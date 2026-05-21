import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { env } from './config/env';
import { apiRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import matrixRoutes from './routes/matrix.routes';
import walletRoutes from './routes/wallet.routes';
import commissionRoutes from './routes/commission.routes';
import withdrawalRoutes from './routes/withdrawal.routes';
import paymentRoutes from './routes/payment.routes';
import qrRoutes from './routes/qr.routes';
import posterRoutes from './routes/poster.routes';
import adminRoutes from './routes/admin.routes';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
  app.use(compression());
  app.use(morgan('dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(apiRateLimiter);

  app.use('/uploads', express.static(env.UPLOAD_DIR));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/matrix', matrixRoutes);
  app.use('/api/wallet', walletRoutes);
  app.use('/api/commissions', commissionRoutes);
  app.use('/api/withdrawals', withdrawalRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/qr', qrRoutes);
  app.use('/api/poster', posterRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('/api/health', (_req, res) => res.json({ success: true, message: 'Zira API is running' }));

  app.use(errorHandler);

  return app;
}
