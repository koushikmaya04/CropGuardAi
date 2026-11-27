import { Router } from 'express';
import { diseaseController } from '../controllers/disease.controller';

const router = Router();

router.get('/', diseaseController.getAllDiseases);
router.get('/:id', diseaseController.getDiseaseById);

export { router as diseaseRoutes };
export default router;
