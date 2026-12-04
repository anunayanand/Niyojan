import { Router } from 'express';
import { NoteController } from '../controllers/noteController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);

router.get('/', NoteController.list);
router.post('/', NoteController.create);
router.patch('/:id', NoteController.update);
router.delete('/:id', NoteController.remove);

export default router;
