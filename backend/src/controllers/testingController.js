import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { seedDatabase } from '../seeds/seedData.js';

export const resetDemoData = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    throw new AppError(403, 'The reset endpoint is disabled in production.', 'RESET_DISABLED');
  }
  const result = await seedDatabase({ reset: true });
  return sendSuccess(res, result, { message: 'Test data was reset.' });
});
