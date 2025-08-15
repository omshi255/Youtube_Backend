import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../utils/multer.js';

const router = Router();

router.get('/me', requireAuth, UserController.me);
router.patch('/me', requireAuth, uploadImage.single('avatar'), UserController.updateMe);

export default router;
