import { Router } from 'express';
import { getTemplates, generatePoster, uploadTemplate } from '../controllers/poster.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { upload } from '../middleware/upload';
const router = Router();
router.get('/templates', getTemplates);
router.post('/generate', authenticate, generatePoster);
router.post('/upload-template', authenticate, requireAdmin, upload.single('template'), uploadTemplate);
export default router;
