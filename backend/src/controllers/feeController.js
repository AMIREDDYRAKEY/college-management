import { randomUUID } from 'node:crypto';
import { Fee } from '../models/Fee.js';
import { Student } from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { recordActivity } from '../utils/activity.js';
import { getPagination, paginationMeta } from '../utils/query.js';
import { serializeFee } from '../utils/serializers.js';
import { validateFeeInput, validatePaymentInput } from '../utils/validators.js';

async function getStudent(studentId) {
  const student = await Student.findOne({ studentId });
  if (!student) throw new AppError(404, 'Student record was not found.', 'STUDENT_NOT_FOUND');
  return student;
}

async function getFee(id) {
  const fee = await Fee.findById(id).populate('student');
  if (!fee) throw new AppError(404, 'Fee record was not found.', 'FEE_NOT_FOUND');
  return fee;
}

export const listFees = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.user.role === 'Student') {
    if (!req.user.student) throw new AppError(403, 'This student account is not linked to a student record.', 'FORBIDDEN');
    filter.student = req.user.student;
  } else if (req.query.studentId) {
    filter.student = (await getStudent(String(req.query.studentId).trim().toUpperCase()))._id;
  }
  if (req.query.status) filter.status = String(req.query.status).trim();
  const [records, total] = await Promise.all([
    Fee.find(filter).populate('student').sort({ dueDate: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Fee.countDocuments(filter),
  ]);
  return sendSuccess(res, { items: records.map(serializeFee), pagination: paginationMeta(total, page, limit) }, { message: 'Fee records retrieved.' });
});

export const getFeeById = asyncHandler(async (req, res) => {
  const fee = await getFee(req.params.id);
  if (req.user.role === 'Student' && String(req.user.student || '') !== String(fee.student._id)) throw new AppError(403, 'You can only access your own fee records.', 'FORBIDDEN');
  return sendSuccess(res, serializeFee(fee), { message: 'Fee record retrieved.' });
});

export const createFee = asyncHandler(async (req, res) => {
  const { studentId, title, totalAmount, dueDate } = validateFeeInput(req.body);
  const student = await getStudent(studentId);
  const fee = await Fee.create({ student: student._id, title, totalAmount, dueDate });
  await fee.populate('student');
  await recordActivity({ action: 'Fee Record Added', detail: `${title} (${totalAmount}) was created for ${student.fullName}.`, module: 'Fees', actor: req.user });
  return sendSuccess(res, serializeFee(fee), { statusCode: 201, message: 'Fee record created.' });
});

export const recordPayment = asyncHandler(async (req, res) => {
  const fee = await getFee(req.params.id);
  const { amount, method, note } = validatePaymentInput(req.body);
  const remaining = Number(fee.totalAmount) - Number(fee.paidAmount);
  if (amount > remaining) throw new AppError(400, `Payment cannot exceed the remaining balance of ${remaining}.`, 'PAYMENT_EXCEEDS_BALANCE');
  fee.payments.push({ amount, method, note, reference: `SIM-${randomUUID().slice(0, 8).toUpperCase()}`, recordedBy: req.user._id });
  fee.paidAmount += amount;
  fee.status = fee.paidAmount >= fee.totalAmount ? 'Paid' : 'Partial';
  await fee.save();
  await recordActivity({ action: 'Simulated Payment Recorded', detail: `${fee.student.fullName} paid ${amount} by ${method}.`, module: 'Fees', actor: req.user });
  return sendSuccess(res, serializeFee(fee), { message: 'Simulated payment recorded.' });
});
