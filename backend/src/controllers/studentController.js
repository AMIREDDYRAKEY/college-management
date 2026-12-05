import { Attendance } from '../models/Attendance.js';
import { Fee } from '../models/Fee.js';
import { Student } from '../models/Student.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { recordActivity } from '../utils/activity.js';
import { escapeRegex, getPagination, paginationMeta } from '../utils/query.js';
import { serializeStudent } from '../utils/serializers.js';
import { validateStudentInput } from '../utils/validators.js';

async function findStudentOrThrow(id) {
  const student = await Student.findById(id);
  if (!student) throw new AppError(404, 'Student record was not found.', 'STUDENT_NOT_FOUND');
  return student;
}

function enforceStudentOwnership(student, user) {
  if (user.role === 'Student' && String(user.student || '') !== String(student._id)) throw new AppError(403, 'You can only access your own student record.', 'FORBIDDEN');
}

export const listStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.department) filter.department = String(req.query.department).trim();
  if (req.query.course) filter.course = String(req.query.course).trim();
  if (req.query.year) filter.year = String(req.query.year).trim();
  if (req.query.q) {
    const pattern = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ studentId: pattern }, { fullName: pattern }, { email: pattern }, { mobile: pattern }];
  }
  const [records, total] = await Promise.all([Student.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Student.countDocuments(filter)]);
  return sendSuccess(res, { items: records.map(serializeStudent), pagination: paginationMeta(total, page, limit) }, { message: 'Students retrieved.' });
});

export const getStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOrThrow(req.params.id);
  enforceStudentOwnership(student, req.user);
  return sendSuccess(res, serializeStudent(student), { message: 'Student retrieved.' });
});

export const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(validateStudentInput(req.body));
  await recordActivity({ action: 'Student Added', detail: `${student.fullName} (${student.studentId}) was enrolled in ${student.course}.`, module: 'Students', actor: req.user });
  return sendSuccess(res, serializeStudent(student), { statusCode: 201, message: 'Student created.' });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOrThrow(req.params.id);
  enforceStudentOwnership(student, req.user);
  Object.assign(student, validateStudentInput(req.body, { partial: true }));
  await student.save();
  await recordActivity({ action: 'Student Updated', detail: `${student.fullName} (${student.studentId}) was updated.`, module: 'Students', actor: req.user });
  return sendSuccess(res, serializeStudent(student), { message: 'Student updated.' });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOrThrow(req.params.id);
  await Promise.all([Attendance.deleteMany({ student: student._id }), Fee.deleteMany({ student: student._id }), User.updateMany({ student: student._id }, { $set: { student: null } }), student.deleteOne()]);
  await recordActivity({ action: 'Student Deleted', detail: `${student.fullName} (${student.studentId}) and related test records were removed.`, module: 'Students', actor: req.user });
  return sendSuccess(res, { id: String(student._id) }, { message: 'Student deleted.' });
});
