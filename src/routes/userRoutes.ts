import { Router } from 'express';
import { addUser, getUsers } from '../controllers/userController';

const router = Router();

router.get('/add', addUser);
router.get('/', getUsers);

export default router;
