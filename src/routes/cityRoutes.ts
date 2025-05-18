import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { getCities } from '../controllers/cityController';

const router = Router();

router.get('/', authMiddleware, getCities);

export default router;
