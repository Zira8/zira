import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { env } from './config/env';
import { apiRateLimiter, authRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generateCsrfToken } from './middleware/csrf';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import matrixRoutes from './routes/matrix.routes';
import walletRoutes from './routes/wallet.routes';
import commissionRoutes from './routes/commission.routes';
import paymentRoutes from './routes/payment.routes';
import withdrawalRoutes from './routes/withdrawal.routes';
import qrRoutes from './routes/qr.routes';
import adminRoutes from './routes/admin.routes';
import posterRoutes from './routes/poster.routes';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use('/uploads', express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)));

  app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.get('/api/csrf-token', generateCsrfToken);

  app.use('/api', apiRateLimiter);
  app.use('/api/auth', authRateLimiter, authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/matrix', matrixRoutes);
  app.use('/api/wallet', walletRoutes);
  app.use('/api/commissions', commissionRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/withdrawals', withdrawalRoutes);
  app.use('/api/qr', qrRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/posters', posterRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp;
