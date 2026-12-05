import { Router } from 'express';
import { listAttendance, markAttendance } from '../controllers/attendanceController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const attendanceRouter = Router();

attendanceRouter.get('/', protect, allowRoles('Admin', 'Faculty', 'Student'), listAttendance);
attendanceRouter.post('/', protect, allowRoles('Admin', 'Faculty'), markAttendance);
attendanceRouter.post('/mark', protect, allowRoles('Admin', 'Faculty'), markAttendance);
