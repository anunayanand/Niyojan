import { Router } from 'express';
import multer from 'multer';
import { ImportController } from '../controllers/importController';
import { requireAuth } from '../middleware/authMiddleware';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
});

const router = Router();

router.use(requireAuth);

router.post('/excel/preview', upload.single('file'), ImportController.preview);
router.post('/excel/validate', upload.single('file'), ImportController.validate);
router.post('/excel/confirm', upload.single('file'), ImportController.confirm);

export default router;
