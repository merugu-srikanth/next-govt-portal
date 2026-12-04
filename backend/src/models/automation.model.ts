import crypto from 'crypto';
import { JsonStore } from '../utils/json-store';
import { cleanText } from '../utils/sanitize';
import { config } from '../config/env.config';

export interface IngestKey {
  id: string;
  name: string;
  preview: string;
  hash: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface IngestLog {
  at: string;
  source: string;
  received: number;
  created: number;
  updated: number;
  duplicates?: number;
  possibleDuplicates?: number;
  invalid?: number;
  skipped: number;
}

export interface AutomationSettings {
  keys: IngestKey[];
  logs: IngestLog[];
  /** Scraped records an admin deleted, as "source|externalId". They are not created again. */
  deleted?: string[];
}

const FILE = 'automation.json';

const DEFAULTS: AutomationSettings = {
  keys: [],
  logs: []
};

const sha = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

export class AutomationModel {
  public static get(): AutomationSettings {
    const stored = JsonStore.read<AutomationSettings>(FILE, () => ({ ...DEFAULTS, keys: [], logs: [] }));
    // Settings of the removed auto publish option are dropped on the next save
    const { publishMode: _mode, rules: _rules, ...settings } = stored as AutomationSettings & { publishMode?: unknown; rules?: unknown };
    return settings;
  }

  private static save(next: AutomationSettings): void {
    JsonStore.write(FILE, next);
  }

  /** Settings as shown to admins: key hashes never leave the server. */
  public static view() {
    const s = this.get();
    return {
      logs: s.logs,
      keys: s.keys.map(({ hash: _hash, ...k }) => k),
      envKeyConfigured: Boolean(config.ingestApiKey)
    };
  }

  public static wasDeleted(source: string, externalId: string): boolean {
    return Boolean(this.get().deleted?.includes(`${source}|${externalId}`));
  }

  public static rememberDeleted(source: string, externalId: string): void {
    const s = this.get();
    s.deleted = [...new Set([...(s.deleted || []), `${source}|${externalId}`])].slice(-5000);
    this.save(s);
  }

  public static createKey(name: unknown) {
    const s = this.get();
    const plain = `ngp_${crypto.randomBytes(24).toString('base64url')}`;
    s.keys.push({
      id: crypto.randomUUID(),
      name: cleanText(name, 60) || 'AI scraper',
      preview: `${plain.slice(0, 8)}…${plain.slice(-4)}`,
      hash: sha(plain),
      createdAt: new Date().toISOString()
    });
    this.save(s);
    return { key: plain, settings: this.view() };
  }

  public static revokeKey(id: string) {
    const s = this.get();
    s.keys = s.keys.filter((k) => k.id !== id);
    this.save(s);
    return this.view();
  }

  /** Returns the key's name when valid, otherwise null. */
  public static verifyKey(plain: string): string | null {
    const given = Buffer.from(sha(plain));
    const same = (hash: string) => crypto.timingSafeEqual(given, Buffer.from(hash));
    if (config.ingestApiKey && same(sha(config.ingestApiKey))) return 'env key';
    const s = this.get();
    const found = s.keys.find((k) => same(k.hash));
    if (!found) return null;
    found.lastUsedAt = new Date().toISOString();
    this.save(s);
    return found.name;
  }

  public static addLog(log: IngestLog): void {
    const s = this.get();
    s.logs = [log, ...s.logs].slice(0, 100);
    this.save(s);
  }
}
