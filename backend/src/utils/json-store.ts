import dns from 'dns';
import fs from 'fs';
import path from 'path';
import { MongoClient, Db, AnyBulkWriteOperation } from 'mongodb';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../../data-store');
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

/** Collection for whole-file values (settings objects, lists without unique ids). */
const KV = 'store_kv';
/** Collection holding the item order of each list stored item-by-item. */
const ORDER = 'store_order';

type Item = { id: string };

/** A list whose items all have a unique string id is stored one document per item, so it can grow past 16 MB. */
function isItemList(data: unknown): data is Item[] {
  if (!Array.isArray(data) || data.length === 0) return false;
  const ids = new Set<string>();
  for (const x of data) {
    if (!x || typeof x !== 'object' || typeof (x as Item).id !== 'string' || !(x as Item).id) return false;
    ids.add((x as Item).id);
  }
  return ids.size === data.length;
}

const collectionFor = (fileName: string) => 'store_' + fileName.replace(/\.json$/, '').replace(/[^a-z0-9]+/gi, '_');

/**
 * Keeps the app's data. Without MONGODB_URI it reads and writes JSON files in data-store/ (local development).
 * With MONGODB_URI, all data is loaded from MongoDB at startup (init) into memory; reads stay synchronous and
 * every write is saved to MongoDB in the background, in order, and also to the local JSON file as a backup.
 * On first start against an empty database, the existing JSON files are uploaded to MongoDB.
 */
export class JsonStore {
  private static db: Db | null = null;
  private static client: MongoClient | null = null;
  private static cache = new Map<string, string>();
  /** What MongoDB holds per file: item json by id (item lists) or the whole json (kv), plus the id order. */
  private static synced = new Map<string, { items?: Map<string, string>; order?: string; whole?: string }>();
  private static queue: Promise<void> = Promise.resolve();
  /**
   * Changes whenever something shown on the public site is saved (jobs, pages, settings…).
   * The website keys its page cache on it, so an edit shows up at once instead of after the cache expires.
   */
  private static contentVersion = 0;
  /** Set on first use: on Workers the clock reads 0 while modules load. */
  public static getContentVersion(): number {
    if (!this.contentVersion) this.contentVersion = Date.now();
    return this.contentVersion;
  }
  private static readonly PUBLIC_FILES = new Set([
    'jobs.json',
    'cms-pages.json',
    'cms-upgrades.json',
    'site-settings.json',
    'states.json',
    'marketing.json',
    'masters.json'
  ]);

  public static usingMongo(): boolean {
    return this.db !== null;
  }

  /** Connects to MongoDB when MONGODB_URI is set and loads every stored data set into memory. */
  public static async init(): Promise<void> {
    let uri = (process.env.MONGODB_URI || '').trim();
    if (!uri) {
      console.log('[store] MONGODB_URI not set: using JSON files in', DATA_DIR);
      return;
    }
    const pw = (process.env.MONGODB_PASSWORD || '').trim();
    if (pw) uri = uri.replace(/:(PASSWORD|<password>|<db_password>)@/, `:${encodeURIComponent(pw)}@`);

    const t0 = Date.now();
    // Few connections and short waits: a start-up that hangs gets the Durable Object reset, and every reset
    // used to open more connections until the database refused new ones.
    const opts = { serverSelectionTimeoutMS: 12000, connectTimeoutMS: 10000, maxPoolSize: 5, minPoolSize: 0, maxIdleTimeMS: 60000 };
    await this.client?.close(true).catch(() => undefined);
    this.client = new MongoClient(uri, opts);
    try {
      await this.client.connect();
    } catch (err) {
      await this.client.close(true).catch(() => undefined);
      // Some home routers refuse the SRV lookup that mongodb+srv:// needs; retry through public DNS.
      if (!/querySrv/i.test(String((err as Error).message))) throw err;
      console.warn('[store] MongoDB SRV lookup failed on the local DNS; retrying with public DNS');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      this.client = new MongoClient(uri, opts);
      await this.client.connect();
    }
    this.db = this.client.db(process.env.MONGODB_DB || undefined);

    console.log(`[store] connected in ${Date.now() - t0} ms`);
    // Everything is read at the same time: one after another took longer than a Durable Object may wait at start-up
    const db = this.db;
    const [kvs, orders] = await Promise.all([
      db.collection<{ _id: string; data: unknown }>(KV).find().toArray(),
      db.collection<{ _id: string; ids: string[] }>(ORDER).find().toArray()
    ]);
    console.log(`[store] kv+order read in ${Date.now() - t0} ms: ${kvs.length} kv, ${orders.length} lists`);
    for (const kv of kvs) {
      const json = JSON.stringify(kv.data);
      this.cache.set(kv._id, json);
      this.synced.set(kv._id, { whole: json });
    }
    const lists = await Promise.all(
      orders.map(async (ord) => ({ ord, docs: await db.collection<{ _id: string; doc: Item }>(collectionFor(ord._id)).find().toArray() }))
    );
    console.log(`[store] lists read in ${Date.now() - t0} ms: ${lists.map((l) => `${l.ord._id}=${l.docs.length}`).join(' ')}`);
    for (const { ord, docs } of lists) {
      const byId = new Map(docs.map((d) => [d._id, d.doc]));
      const list = ord.ids.map((id) => byId.get(id)).filter(Boolean) as Item[];
      this.cache.set(ord._id, JSON.stringify(list));
      this.synced.set(ord._id, {
        items: new Map(list.map((x) => [x.id, JSON.stringify(x)])),
        order: JSON.stringify(ord.ids)
      });
    }

    // First run against this database: upload the existing JSON files.
    if (fs.existsSync(DATA_DIR)) {
      for (const f of fs.readdirSync(DATA_DIR)) {
        if (!f.endsWith('.json') || this.cache.has(f)) continue;
        const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf-8'));
        this.cache.set(f, JSON.stringify(data));
        await this.persist(f, data);
        console.log(`[store] uploaded ${f} to MongoDB`);
      }
    }
    console.log(`[store] MongoDB connected (${this.db.databaseName}), ${this.cache.size} data sets loaded`);
  }

  /** Waits for pending MongoDB writes, then closes the connection. */
  public static async close(): Promise<void> {
    await this.queue;
    await this.client?.close();
  }

  /** Resolves once every save started so far has reached MongoDB (or failed and been logged). */
  public static flush(): Promise<void> {
    return this.queue;
  }

  /**
   * Where uploaded images go when there is no writable disk (Cloudflare Workers: an R2 bucket).
   * Without it, uploads are written to the local uploads/ folder.
   */
  private static assetStore: ((name: string, bytes: Uint8Array, contentType: string) => Promise<void>) | null = null;

  public static setAssetStore(store: (name: string, bytes: Uint8Array, contentType: string) => Promise<void>): void {
    this.assetStore = store;
  }

  private static ensureDir(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  public static getUploadsDir(): string {
    try {
      this.ensureDir(UPLOADS_DIR);
    } catch (e) {
      // No writable disk (Cloudflare Workers): uploads are served from the asset store instead.
      if (!this.assetStore) throw e;
    }
    return UPLOADS_DIR;
  }

  public static read<T>(fileName: string, initializer: () => T): T {
    if (this.db) {
      const json = this.cache.get(fileName);
      if (json === undefined) {
        const initial = initializer();
        this.write(fileName, initial);
        return JSON.parse(JSON.stringify(initial)) as T;
      }
      return JSON.parse(json) as T;
    }

    this.ensureDir(DATA_DIR);
    const filePath = path.join(DATA_DIR, fileName);

    if (!fs.existsSync(filePath)) {
      const initial = initializer();
      this.write(fileName, initial);
      return initial;
    }

    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    } catch (error) {
      // Never replace real data with seed data: keep the file and fail loudly
      throw new Error(`Data file ${fileName} is unreadable: ${(error as Error).message}`);
    }
  }

  private static shared = new Map<string, { version: string; value: readonly unknown[] }>();

  /**
   * The same list for every reader until the file is saved again, so it is parsed once and not on every request.
   * READ ONLY: never change the list or its items. Code that edits uses read(), which gives its own copy.
   */
  public static readShared<T>(fileName: string, initializer: () => T[]): readonly T[] {
    const version = () => {
      if (this.db) return this.cache.get(fileName);
      const file = path.join(DATA_DIR, fileName);
      if (!fs.existsSync(file)) return undefined;
      const { mtimeMs, size } = fs.statSync(file);
      return `${mtimeMs}-${size}`;
    };
    const now = version();
    const hit = this.shared.get(fileName);
    if (hit && now !== undefined && hit.version === now) return hit.value as readonly T[];
    const value = Object.freeze(this.read<T[]>(fileName, initializer));
    this.shared.set(fileName, { version: version() ?? '', value });
    return value;
  }

  private static keepDailyCopy(filePath: string, fileName: string): void {
    if (!fs.existsSync(filePath)) return;
    const dir = path.join(DATA_DIR, 'backups', new Date().toISOString().slice(0, 10));
    const copy = path.join(dir, fileName);
    if (fs.existsSync(copy)) return;
    this.ensureDir(dir);
    fs.copyFileSync(filePath, copy);
    const root = path.join(DATA_DIR, 'backups');
    for (const old of fs.readdirSync(root).sort().slice(0, -14)) {
      fs.rmSync(path.join(root, old), { recursive: true, force: true });
    }
  }

  public static write<T>(fileName: string, data: T): void {
    if (this.PUBLIC_FILES.has(fileName)) this.contentVersion = Date.now();
    if (this.db) {
      const json = JSON.stringify(data);
      this.cache.set(fileName, json);
      this.queue = this.queue
        .then(() => this.persist(fileName, JSON.parse(json)))
        .catch((e) => console.error(`[store] MongoDB save of ${fileName} failed (retried on next save):`, e));
      // Cloudflare Workers have no disk for the backup copy below
      if (this.assetStore) return;
    }

    try {
      this.ensureDir(DATA_DIR);
      const filePath = path.join(DATA_DIR, fileName);
      this.keepDailyCopy(filePath, fileName);
      const tempPath = `${filePath}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tempPath, filePath);
    } catch (e) {
      // With MongoDB the local file is only a backup copy.
      if (!this.db) throw e;
    }
  }

  /** Saves only what changed since the last successful save. */
  private static async persist(fileName: string, data: unknown): Promise<void> {
    const db = this.db!;
    const prev = this.synced.get(fileName) ?? {};

    if (!isItemList(data)) {
      const whole = JSON.stringify(data);
      if (prev.whole === whole) return;
      await db
        .collection<{ _id: string; data: unknown }>(KV)
        .replaceOne({ _id: fileName }, { data }, { upsert: true });
      if (prev.items) {
        await db.collection<{ _id: string }>(ORDER).deleteOne({ _id: fileName });
        await db.collection(collectionFor(fileName)).drop().catch(() => undefined);
      }
      this.synced.set(fileName, { whole });
      return;
    }

    const col = db.collection<{ _id: string; doc: Item }>(collectionFor(fileName));
    const before = prev.items ?? new Map<string, string>();
    const after = new Map(data.map((x) => [x.id, JSON.stringify(x)]));
    const ops: AnyBulkWriteOperation<{ _id: string; doc: Item }>[] = [];
    for (const x of data) {
      if (before.get(x.id) !== after.get(x.id)) {
        ops.push({ replaceOne: { filter: { _id: x.id }, replacement: { doc: x }, upsert: true } });
      }
    }
    for (const id of before.keys()) if (!after.has(id)) ops.push({ deleteOne: { filter: { _id: id } } });
    if (ops.length) await col.bulkWrite(ops, { ordered: true });

    const order = JSON.stringify(data.map((x) => x.id));
    if (prev.order !== order) {
      await db
        .collection<{ _id: string; ids: string[] }>(ORDER)
        .replaceOne({ _id: fileName }, { ids: JSON.parse(order) }, { upsert: true });
    }
    if (prev.whole !== undefined) await db.collection<{ _id: string }>(KV).deleteOne({ _id: fileName });
    this.synced.set(fileName, { items: after, order });
  }

  public static saveBase64Asset(fileName: string, base64Input: string): string {
    let mimeExt = '';
    let cleanBase64 = base64Input.trim();

    const dataUriMatch = cleanBase64.match(/^data:([^;]+);base64,(.+)$/);
    if (dataUriMatch) {
      const mime = dataUriMatch[1].toLowerCase();
      cleanBase64 = dataUriMatch[2];
      if (mime.includes('png')) mimeExt = '.png';
      else if (mime.includes('jpeg') || mime.includes('jpg')) mimeExt = '.jpg';
      else if (mime.includes('svg')) mimeExt = '.svg';
      else if (mime.includes('webp')) mimeExt = '.webp';
      else if (mime.includes('icon') || mime.includes('ico')) mimeExt = '.ico';
    }

    const parsed = path.parse(fileName);
    const safeBase = (parsed.name || 'asset')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48);

    const ext = parsed.ext || mimeExt || '.png';
    const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.ico', '.gif'];
    const finalExt = allowedExts.includes(ext.toLowerCase()) ? ext.toLowerCase() : '.png';

    const finalName = `${Date.now()}-${safeBase}${finalExt}`;
    const buffer = Buffer.from(cleanBase64, 'base64');

    const store = this.assetStore;
    if (store) {
      const types: Record<string, string> = {
        '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
        '.webp': 'image/webp', '.ico': 'image/x-icon', '.gif': 'image/gif'
      };
      // Saved in the same queue as data writes, so flush() also waits for it.
      this.queue = this.queue
        .then(() => store(finalName, new Uint8Array(buffer), types[finalExt] || 'application/octet-stream'))
        .catch((e) => console.error(`[store] upload of ${finalName} failed:`, e));
      return `/uploads/${finalName}`;
    }

    this.ensureDir(UPLOADS_DIR);
    fs.writeFileSync(path.join(UPLOADS_DIR, finalName), buffer);
    return `/uploads/${finalName}`;
  }
}
