import bcrypt from 'bcryptjs';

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

export class UserModel {
  // Pre-hashed password for 'Admin@12345'
  // Generated using bcrypt.hashSync('Admin@12345', 10)
  private static defaultHash = bcrypt.hashSync('Admin@12345', 10);
  private static editorHash = bcrypt.hashSync('Editor@12345', 10);

  private static users: AdminUser[] = [
    {
      id: 'admin-1',
      name: 'Chief Portal Administrator',
      email: 'admin@bharatrojgar.in',
      role: 'superadmin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      createdAt: '2026-01-01T00:00:00Z',
      lastLoginAt: '2026-09-26T09:00:00Z',
      passwordHash: this.defaultHash
    },
    {
      id: 'admin-2',
      name: 'Editorial Operations Lead',
      email: 'editor@bharatrojgar.in',
      role: 'editor',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
      createdAt: '2026-03-15T00:00:00Z',
      lastLoginAt: '2026-09-25T14:30:00Z',
      passwordHash: this.editorHash
    }
  ];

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
