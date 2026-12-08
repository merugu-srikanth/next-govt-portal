import bcrypt from 'bcryptjs';
import { config } from '../config/env.config';
import { JsonStore } from '../utils/json-store';

export type AdminRole = 'superadmin' | 'admin' | 'editor';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
  disabled?: boolean;
  /** Login comes from the server settings (.env): cannot be deleted here. */
  builtIn?: boolean;
  passwordHash: string;
}

export type SafeAdminUser = Omit<AdminUser, 'passwordHash'>;

/** Changes saved from the Team page: new users, and edits / deletes of the built-in ones. */
interface StoredUser {
  id: string;
  name?: string;
  email?: string;
  role?: AdminRole;
  passwordHash?: string;
  disabled?: boolean;
  deleted?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

const USERS_FILE = 'admin-users.json';
/** The main super admin (ADMIN_EMAIL / ADMIN_PASSWORD): always kept, so nobody can be locked out. */
export const OWNER_ID = 'admin-1';

function buildUsers(): AdminUser[] {
  const accounts = [
    { id: OWNER_ID, name: 'Chief Portal Administrator', role: 'superadmin' as const, login: config.superAdmin },
    { id: 'admin-2', name: 'Editorial Operations Lead', role: 'editor' as const, login: config.editor },
    { id: 'admin-3', name: 'Content Reviewer', role: 'admin' as const, login: config.reviewer }
  ];

  return accounts.flatMap(({ id, name, role, login }) =>
    login
      ? [
          {
            id,
            name,
            role,
            email: login.email,
            builtIn: true,
            createdAt: '2026-01-01T00:00:00Z',
            passwordHash: bcrypt.hashSync(login.password, 10)
          }
        ]
      : []
  );
}

const safe = ({ passwordHash: _, ...u }: AdminUser): SafeAdminUser => u;

export class UserModel {
  // Built-in accounts come from backend/.env; no credentials are stored in source
  private static builtIn: AdminUser[] = buildUsers();

  private static stored(): StoredUser[] {
    return JsonStore.read<StoredUser[]>(USERS_FILE, () => []);
  }

  private static save(list: StoredUser[]): void {
    JsonStore.write(USERS_FILE, list);
  }

  /** Built-in accounts with their saved changes, then the users added on the Team page. */
  private static all(): AdminUser[] {
    const stored = this.stored();
    const byId = new Map(stored.map((s) => [s.id, s]));
    const out: AdminUser[] = [];
    for (const b of this.builtIn) {
      const s = byId.get(b.id);
      if (s?.deleted && b.id !== OWNER_ID) continue;
      out.push(
        b.id === OWNER_ID
          ? { ...b, name: s?.name ?? b.name, lastLoginAt: s?.lastLoginAt ?? b.lastLoginAt }
          : {
              ...b,
              name: s?.name ?? b.name,
              role: s?.role ?? b.role,
              disabled: s?.disabled ?? false,
              passwordHash: s?.passwordHash ?? b.passwordHash,
              lastLoginAt: s?.lastLoginAt ?? b.lastLoginAt
            }
      );
    }
    const builtInIds = new Set(this.builtIn.map((b) => b.id));
    for (const s of stored) {
      if (builtInIds.has(s.id) || s.deleted || !s.email || !s.passwordHash) continue;
      out.push({
        id: s.id,
        name: s.name || s.email,
        email: s.email,
        role: s.role || 'editor',
        disabled: !!s.disabled,
        createdAt: s.createdAt || new Date().toISOString(),
        lastLoginAt: s.lastLoginAt,
        passwordHash: s.passwordHash
      });
    }
    return out;
  }

  private static patchStored(id: string, patch: Partial<StoredUser>): void {
    const list = this.stored();
    const i = list.findIndex((s) => s.id === id);
    if (i >= 0) list[i] = { ...list[i], ...patch };
    else list.push({ id, ...patch });
    this.save(list);
  }

  /** Find an active admin user by email (case-insensitive) */
  public static async findByEmail(email: string): Promise<AdminUser | null> {
    const e = email.toLowerCase().trim();
    const user = this.all().find((u) => u.email.toLowerCase() === e && !u.disabled);
    return user ? { ...user } : null;
  }

  /** Find admin user by ID */
  public static async findById(id: string): Promise<SafeAdminUser | null> {
    const user = this.all().find((u) => u.id === id);
    return user ? safe(user) : null;
  }

  /** Role of an active user, or null when deleted / disabled. */
  public static currentRole(id: string): AdminRole | null {
    const user = this.all().find((u) => u.id === id);
    return user && !user.disabled ? user.role : null;
  }

  public static async comparePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  /** List all admin users (without password hashes) */
  public static async findAll(): Promise<SafeAdminUser[]> {
    return this.all().map(safe);
  }

  public static async updateLastLogin(id: string): Promise<void> {
    this.patchStored(id, { lastLoginAt: new Date().toISOString() });
  }

  public static async create(input: { name: string; email: string; role: AdminRole; password: string }): Promise<SafeAdminUser> {
    const email = input.email.toLowerCase().trim();
    if (this.all().some((u) => u.email.toLowerCase() === email)) throw new Error('A user with this email already exists.');
    const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const list = this.stored();
    list.push({
      id,
      name: input.name.trim(),
      email,
      role: input.role,
      passwordHash: bcrypt.hashSync(input.password, 10),
      createdAt: new Date().toISOString()
    });
    this.save(list);
    return (await this.findById(id))!;
  }

  public static async update(
    id: string,
    input: { name?: string; email?: string; role?: AdminRole; password?: string; disabled?: boolean }
  ): Promise<SafeAdminUser> {
    const user = this.all().find((u) => u.id === id);
    if (!user) throw new Error('User not found.');
    if (id === OWNER_ID && (input.role || input.disabled !== undefined || input.password || input.email))
      throw new Error('The main super admin login is set in the server settings: only its name can be changed here.');
    if (user.builtIn && input.email && input.email.toLowerCase().trim() !== user.email.toLowerCase())
      throw new Error('This login comes from the server settings: its email cannot be changed here.');
    const patch: Partial<StoredUser> = {};
    if (input.name !== undefined) patch.name = input.name.trim();
    if (input.email !== undefined && !user.builtIn) {
      const email = input.email.toLowerCase().trim();
      if (this.all().some((u) => u.id !== id && u.email.toLowerCase() === email)) throw new Error('A user with this email already exists.');
      patch.email = email;
    }
    if (input.role) patch.role = input.role;
    if (input.disabled !== undefined) patch.disabled = input.disabled;
    if (input.password) patch.passwordHash = bcrypt.hashSync(input.password, 10);
    this.patchStored(id, patch);
    return (await this.findById(id))!;
  }

  public static async remove(id: string): Promise<void> {
    if (id === OWNER_ID) throw new Error('The main super admin cannot be deleted.');
    const user = this.all().find((u) => u.id === id);
    if (!user) throw new Error('User not found.');
    if (user.builtIn) this.patchStored(id, { deleted: true });
    else this.save(this.stored().filter((s) => s.id !== id));
  }
}
