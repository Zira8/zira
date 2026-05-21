import 'dotenv/config';

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  PORT: parseInt(getEnv('PORT', '5000'), 10),
  API_URL: getEnv('API_URL', 'http://localhost:5000'),
  FRONTEND_URL: getEnv('FRONTEND_URL', 'http://localhost:3000'),
  DATABASE_URL: getEnv('DATABASE_URL'),
  JWT_SECRET: getEnv('JWT_SECRET'),
  JWT_REFRESH_SECRET: getEnv('JWT_REFRESH_SECRET', getEnv('JWT_SECRET')),
  JWT_EXPIRES_IN: getEnv('JWT_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: getEnv('JWT_REFRESH_EXPIRES_IN', '7d'),
  BCRYPT_ROUNDS: parseInt(getEnv('BCRYPT_ROUNDS', '12'), 10),
  TOYYIBPAY_API_KEY: process.env.TOYYIBPAY_API_KEY || '',
  TOYYIBPAY_CATEGORY_CODE: process.env.TOYYIBPAY_CATEGORY_CODE || '',
  TOYYIBPAY_SANDBOX: process.env.TOYYIBPAY_SANDBOX === 'true',
  BILLPLZ_API_KEY: process.env.BILLPLZ_API_KEY || '',
  BILLPLZ_COLLECTION_ID: process.env.BILLPLZ_COLLECTION_ID || '',
  BILLPLZ_SANDBOX: process.env.BILLPLZ_SANDBOX === 'true',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
  STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY || '',
  UPLOAD_MAX_SIZE: parseInt(process.env.UPLOAD_MAX_SIZE || '5242880', 10),
  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
};
