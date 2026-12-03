import jwt from 'jsonwebtoken';
import { UserModel, SafeAdminUser } from '../models/user.model';
import { config } from '../config/env.config';

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

export class AuthService {
  /**
   * Authenticate admin user and issue JWT
   */
  public static async login(
    email: string,
    password: string
  ): Promise<{ token: string; user: SafeAdminUser; expiresIn: string }> {
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password credentials.');
    }

    const isValid = await UserModel.comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid email or password credentials.');
    }

    // Update last login
    await UserModel.updateLastLogin(user.id);

    // Payload for JWT
    const payload: TokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };

    const token = jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn']
    });

    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser, expiresIn: config.jwtExpiresIn };
  }

  /**
   * Verify and decode a JWT token
   */
  public static verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, config.jwtSecret) as TokenPayload;
    } catch {
      throw new Error('Invalid or expired authentication token.');
    }
  }

  /**
   * Get user profile by ID
   */
  public static async getUserProfile(id: string): Promise<SafeAdminUser | null> {
    return await UserModel.findById(id);
  }

  /**
   * List all admin users
   */
  public static async getAllUsers(): Promise<SafeAdminUser[]> {
    return await UserModel.findAll();
  }
}
