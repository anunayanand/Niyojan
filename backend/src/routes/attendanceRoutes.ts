import { Router } from 'express';
import { AttendanceController } from '../controllers/attendanceController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import {
  markAttendanceSchema,
  bulkAttendanceSchema,
  correctAttendanceSchema,
} from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', AttendanceController.list);
router.post('/', validateBody(markAttendanceSchema), AttendanceController.mark);
router.post('/bulk', validateBody(bulkAttendanceSchema), AttendanceController.markBulk);
router.patch('/:id/correct', validateBody(correctAttendanceSchema), AttendanceController.correct);
router.get('/calendar', AttendanceController.getCalendar);

export default router;
