import bcrypt from 'bcryptjs';
import { config } from '../config/env.config';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
  passwordHash: string;
}

export type SafeAdminUser = Omit<AdminUser, 'passwordHash'>;

function buildUsers(): AdminUser[] {
  const accounts = [
    { id: 'admin-1', name: 'Chief Portal Administrator', role: 'superadmin' as const, login: config.superAdmin },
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
            createdAt: '2026-01-01T00:00:00Z',
            passwordHash: bcrypt.hashSync(login.password, 10)
          }
        ]
      : []
  );
}

export class UserModel {
  // Accounts come from backend/.env; no credentials are stored in source
  private static users: AdminUser[] = buildUsers();

  /**
   * Find admin user by email (case-insensitive)
   */
  public static async findByEmail(email: string): Promise<AdminUser | null> {
    const user = this.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim()
    );
    return user ? { ...user } : null;
  }

  /**
   * Find admin user by ID
   */
  public static async findById(id: string): Promise<SafeAdminUser | null> {
    const user = this.users.find((u) => u.id === id);
    if (!user) return null;
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }

  /**
   * Compare plain password against hash
   */
  public static async comparePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  /**
   * List all admin users (sanitized without password hashes)
   */
  public static async findAll(): Promise<SafeAdminUser[]> {
    return this.users.map(({ passwordHash: _, ...safe }) => safe);
  }

  /**
   * Update last login timestamp
   */
  public static async updateLastLogin(id: string): Promise<void> {
    const user = this.users.find((u) => u.id === id);
    if (user) {
      user.lastLoginAt = new Date().toISOString();
    }
  }
}
