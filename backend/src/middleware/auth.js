import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  if (!authorization.startsWith('Bearer ')) throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  try {
    const payload = jwt.verify(authorization.slice(7).trim(), process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) throw new AppError(401, 'Your account is no longer active.', 'ACCOUNT_INACTIVE');
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(401, 'Your session is invalid or has expired.', 'INVALID_TOKEN');
  }
});

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) return next(new AppError(403, 'You do not have permission to perform this action.', 'FORBIDDEN'));
    return next();
  };
}
