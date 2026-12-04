import fs from 'fs';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../../data-store');
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

export class JsonStore {
  private static ensureDir(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  public static getUploadsDir(): string {
    this.ensureDir(UPLOADS_DIR);
    return UPLOADS_DIR;
  }

  public static read<T>(fileName: string, initializer: () => T): T {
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
    this.ensureDir(DATA_DIR);
    const filePath = path.join(DATA_DIR, fileName);
    this.keepDailyCopy(filePath, fileName);
    const tempPath = `${filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, filePath);
  }

  public static saveBase64Asset(fileName: string, base64Input: string): string {
    this.ensureDir(UPLOADS_DIR);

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
    const targetPath = path.join(UPLOADS_DIR, finalName);
    const buffer = Buffer.from(cleanBase64, 'base64');
    fs.writeFileSync(targetPath, buffer);

    return `/uploads/${finalName}`;
  }
}
