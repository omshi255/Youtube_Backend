import { Router } from 'express';
import { VideoController } from '../controllers/videoController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../utils/multer.js';

const router = Router();

router.get('/', VideoController.list);
router.get('/mine', requireAuth, VideoController.myVideos);
router.get('/:id', VideoController.get);
router.post('/', requireAuth, uploadImage.single('thumbnail'), VideoController.create);
router.patch('/:id', requireAuth, uploadImage.single('thumbnail'), VideoController.update);
router.delete('/:id', requireAuth, VideoController.remove);

export default router;
