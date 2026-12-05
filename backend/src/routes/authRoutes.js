import { Router } from 'express';
import { getMe, login, register, requestPasswordReset } from '../controllers/authController.js';
import { allowRoles, protect } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/forgot-password', requestPasswordReset);
authRouter.get('/me', protect, getMe);
authRouter.post('/register', protect, allowRoles('Admin'), register);
