import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const LEAKED_VALUES = [
  'bharatrojgar-admin-super-secure-jwt-secret-key-2026',
  'Admin@12345',
  'Editor@12345'
];

function requireSecret(name: string, minLength: number): string {
  const value = process.env[name] || '';
  if (value.length < minLength || LEAKED_VALUES.includes(value)) {
    throw new Error(
      `${name} must be set in backend/.env (min ${minLength} characters, not an old default). See .env.example.`
    );
  }
  return value;
}

function optionalAccount(prefix: string): { email: string; password: string } | null {
  const email = process.env[`${prefix}_EMAIL`]?.trim();
  if (!email) return null;
  return { email, password: requireSecret(`${prefix}_PASSWORD`, 10) };
}

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  adminCorsOrigin: process.env.ADMIN_CORS_ORIGIN || 'http://localhost:5173',
  jwtSecret: requireSecret('JWT_SECRET', 32),
  superAdmin: {
    email: process.env.ADMIN_EMAIL?.trim() || 'info@govtcareeralerts.com',
    password: requireSecret('ADMIN_PASSWORD', 10)
  },
  reviewer: optionalAccount('REVIEWER'),
  editor: optionalAccount('EDITOR'),
  ingestApiKey: process.env.INGEST_API_KEY ? requireSecret('INGEST_API_KEY', 24) : '',
  trustProxy: process.env.TRUST_PROXY === 'true',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  isProduction: process.env.NODE_ENV === 'production'
};
