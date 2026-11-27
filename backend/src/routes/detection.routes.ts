import { Router } from 'express';
import { detectionController } from '../controllers/detection.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { detectLimiter } from '../middleware/rate-limit.middleware';
import { uploadSingle } from '../middleware/upload.middleware';

const router = Router();

router.post(
  '/predict',
  authenticateToken,
  detectLimiter,
  uploadSingle,
  detectionController.predict
);
router.get('/history', authenticateToken, detectionController.getHistory);
router.get('/history/:id', authenticateToken, detectionController.getHistoryById);

export { router as detectionRoutes };
export default router;
