import { Router } from 'express';
import { addUser, getUsers } from '../controllers/userController';

const router: Router = Router();

router.post('/add', addUser);
router.get('/', getUsers);

export default router;
