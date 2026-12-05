import { Router } from 'express';
import { createCourse, deleteCourse, getCourse, listCourses, updateCourse } from '../controllers/courseController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const courseRouter = Router();

courseRouter.route('/')
  .get(protect, allowRoles('Admin', 'Faculty', 'Student'), listCourses)
  .post(protect, allowRoles('Admin', 'Faculty'), createCourse);
courseRouter.route('/:id')
  .get(protect, allowRoles('Admin', 'Faculty', 'Student'), getCourse)
  .put(protect, allowRoles('Admin', 'Faculty'), updateCourse)
  .delete(protect, allowRoles('Admin'), deleteCourse);
