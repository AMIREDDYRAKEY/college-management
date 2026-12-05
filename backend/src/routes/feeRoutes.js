import { Router } from 'express';
import { createFee, getFeeById, listFees, recordPayment } from '../controllers/feeController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const feeRouter = Router();

feeRouter.route('/')
  .get(protect, allowRoles('Admin', 'Faculty', 'Student'), listFees)
  .post(protect, allowRoles('Admin', 'Faculty'), createFee);
feeRouter.post('/:id/payments', protect, allowRoles('Admin', 'Faculty'), recordPayment);
feeRouter.post('/:id/payment', protect, allowRoles('Admin', 'Faculty'), recordPayment);
feeRouter.get('/:id', protect, allowRoles('Admin', 'Faculty', 'Student'), getFeeById);
