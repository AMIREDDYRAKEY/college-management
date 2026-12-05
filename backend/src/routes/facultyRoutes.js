import { Router } from 'express';
import { createFaculty, deleteFaculty, getFaculty, listFaculty, updateFaculty } from '../controllers/facultyController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const facultyRouter = Router();

facultyRouter.route('/')
  .get(protect, allowRoles('Admin', 'Faculty'), listFaculty)
  .post(protect, allowRoles('Admin'), createFaculty);
facultyRouter.route('/:id')
  .get(protect, allowRoles('Admin', 'Faculty'), getFaculty)
  .put(protect, allowRoles('Admin'), updateFaculty)
  .delete(protect, allowRoles('Admin'), deleteFaculty);
