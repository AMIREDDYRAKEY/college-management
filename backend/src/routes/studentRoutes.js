import { Router } from 'express';
import { createStudent, deleteStudent, getStudent, listStudents, updateStudent } from '../controllers/studentController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const studentRouter = Router();

studentRouter.route('/')
  .get(protect, allowRoles('Admin', 'Faculty'), listStudents)
  .post(protect, allowRoles('Admin', 'Faculty'), createStudent);
studentRouter.route('/:id')
  .get(protect, allowRoles('Admin', 'Faculty', 'Student'), getStudent)
  .put(protect, allowRoles('Admin', 'Faculty'), updateStudent)
  .delete(protect, allowRoles('Admin'), deleteStudent);
