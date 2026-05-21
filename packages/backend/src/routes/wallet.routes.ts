import { Router } from 'express';
import { getWallet, getHistory, getStats, approveCommissions } from '../controllers/wallet.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
const router = Router();
router.get('/', authenticate, getWallet);
router.get('/history', authenticate, getHistory);
router.get('/stats', authenticate, getStats);
router.post('/approve-commissions', authenticate, requireAdmin, approveCommissions);
export default router;
