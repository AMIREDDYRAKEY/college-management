import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Student } from '../models/Student.js';
import { Faculty } from '../models/Faculty.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { serializeUser } from '../utils/serializers.js';
import { validateLoginInput, validateRegistrationInput } from '../utils/validators.js';
import { recordActivity } from '../utils/activity.js';

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new AppError(500, 'JWT_SECRET is not configured.', 'SERVER_MISCONFIGURED');
  return jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
}

async function attachRoleReference(payload, body) {
  if (payload.role === 'Student' && body.studentId) {
    const student = await Student.findOne({ studentId: String(body.studentId).trim().toUpperCase() });
    if (!student) throw new AppError(400, 'The selected student record was not found.', 'STUDENT_NOT_FOUND');
    payload.student = student._id;
  }
  if (payload.role === 'Faculty' && body.facultyId) {
    const faculty = await Faculty.findOne({ facultyId: String(body.facultyId).trim().toUpperCase() });
    if (!faculty) throw new AppError(400, 'The selected faculty record was not found.', 'FACULTY_NOT_FOUND');
    payload.faculty = faculty._id;
  }
}

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = validateLoginInput(req.body);
  const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] }).select('+password').populate('student faculty');
  if (!user || !user.isActive || !(await user.comparePassword(password))) throw new AppError(401, 'Invalid email/username or password.', 'INVALID_CREDENTIALS');
  const token = createToken(user);
  await recordActivity({ action: 'User Signed In', detail: `${user.name} signed in to the administration portal.`, module: 'Authentication', actor: user });
  return sendSuccess(res, { token, user: serializeUser(user) }, { message: 'Signed in successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('student faculty');
  return sendSuccess(res, serializeUser(user), { message: 'Current user retrieved.' });
});

export const register = asyncHandler(async (req, res) => {
  const payload = validateRegistrationInput(req.body);
  await attachRoleReference(payload, req.body);
  const user = await User.create(payload);
  const populated = await User.findById(user._id).populate('student faculty');
  await recordActivity({ action: 'User Account Created', detail: `${user.name} was added as a ${user.role}.`, module: 'Authentication', actor: req.user });
  return sendSuccess(res, serializeUser(populated), { statusCode: 201, message: 'User account created.' });
});

export const requestPasswordReset = asyncHandler(async (req, res) => sendSuccess(
  res,
  { accepted: true },
  { message: 'If an account matches that email address, reset instructions have been queued.' }
));
