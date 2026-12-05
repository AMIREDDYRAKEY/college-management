import { Router } from 'express';
import { resetDemoData } from '../controllers/testingController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const testingRouter = Router();
testingRouter.post('/reset', protect, allowRoles('Admin'), resetDemoData);
