import { Router } from 'express';
import { authUser } from '../controllers/authController';

const router: Router = Router();

router.post('/', authUser);

export default router;
