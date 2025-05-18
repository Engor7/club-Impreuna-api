import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { uploadSingleImage } from '../middlewares/uploadMiddleware';
import { uploadAvatar } from '../controllers/uploadController';

import { updateAboutText } from '../controllers/User/updateAboutText';
import { updateName } from '../controllers/User/updateName';
import { updatePurpose } from '../controllers/User/updatePurpose';
import { updatePreferences } from '../controllers/User/updatePreferences';

const router: Router = Router();

router.patch('/about', authMiddleware, updateAboutText);
router.patch('/name', authMiddleware, updateName);
router.patch('/purpose', authMiddleware, updatePurpose);
router.patch('/preferences', authMiddleware, updatePreferences);
router.put('/avatar', authMiddleware, uploadSingleImage, uploadAvatar);

export default router;
