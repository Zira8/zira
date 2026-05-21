import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

type NodeEnv = 'development' | 'test' | 'production';

interface EnvConfig {
  NODE_ENV: NodeEnv;
  PORT: number;
  DATABASE_URL: string;
  FRONTEND_URL: string;
  API_BASE_URL: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  BCRYPT_ROUNDS: number;
  UPLOAD_DIR: string;
  MAX_UPLOAD_SIZE_MB: number;
  CSRF_SECRET: string;
  RATE_LIMIT_AUTH_WINDOW_MS: number;
  RATE_LIMIT_AUTH_MAX: number;
  RATE_LIMIT_API_WINDOW_MS: number;
  RATE_LIMIT_API_MAX: number;
}

const required = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const asNumber = (key: string, fallback: string): number => {
  const value = Number(required(key, fallback));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Environment variable ${key} must be a positive number`);
  }
  return value;
};

const nodeEnv = (process.env.NODE_ENV ?? 'development') as NodeEnv;

export const env: EnvConfig = {
  NODE_ENV: nodeEnv,
  PORT: asNumber('PORT', '5000'),
  DATABASE_URL: required('DATABASE_URL'),
  FRONTEND_URL: required('FRONTEND_URL', 'http://localhost:3000'),
  API_BASE_URL: required('API_BASE_URL', 'http://localhost:5000'),
  JWT_SECRET: required('JWT_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_EXPIRES_IN: required('JWT_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: required('JWT_REFRESH_EXPIRES_IN', '7d'),
  BCRYPT_ROUNDS: asNumber('BCRYPT_ROUNDS', '12'),
  UPLOAD_DIR: required('UPLOAD_DIR', 'uploads'),
  MAX_UPLOAD_SIZE_MB: asNumber('MAX_UPLOAD_SIZE_MB', '5'),
  CSRF_SECRET: required('CSRF_SECRET'),
  RATE_LIMIT_AUTH_WINDOW_MS: asNumber('RATE_LIMIT_AUTH_WINDOW_MS', '60000'),
  RATE_LIMIT_AUTH_MAX: asNumber('RATE_LIMIT_AUTH_MAX', '5'),
  RATE_LIMIT_API_WINDOW_MS: asNumber('RATE_LIMIT_API_WINDOW_MS', '60000'),
  RATE_LIMIT_API_MAX: asNumber('RATE_LIMIT_API_MAX', '100'),
};
