import { Attendance } from '../models/Attendance.js';
import { Student } from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { recordActivity } from '../utils/activity.js';
import { getPagination, paginationMeta } from '../utils/query.js';
import { serializeAttendance } from '../utils/serializers.js';
import { validateAttendanceInput } from '../utils/validators.js';

function dayRange(value) {
  const source = new Date(value);
  const start = new Date(Date.UTC(source.getUTCFullYear(), source.getUTCMonth(), source.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

async function studentFromId(studentId) {
  const student = await Student.findOne({ studentId });
  if (!student) throw new AppError(404, 'Student record was not found.', 'STUDENT_NOT_FOUND');
  return student;
}

export const listAttendance = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.user.role === 'Student') {
    if (!req.user.student) throw new AppError(403, 'This student account is not linked to a student record.', 'FORBIDDEN');
    filter.student = req.user.student;
  } else if (req.query.studentId) {
    filter.student = (await studentFromId(String(req.query.studentId).trim().toUpperCase()))._id;
  }
  if (req.query.status) filter.status = String(req.query.status).trim();
  if (req.query.date) {
    const { start, end } = dayRange(req.query.date);
    filter.date = { $gte: start, $lt: end };
  } else if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = dayRange(req.query.from).start;
    if (req.query.to) filter.date.$lt = dayRange(req.query.to).end;
  }
  const [records, total] = await Promise.all([
    Attendance.find(filter).populate('student').populate('markedBy', 'name').sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Attendance.countDocuments(filter),
  ]);
  return sendSuccess(res, { items: records.map(serializeAttendance), pagination: paginationMeta(total, page, limit) }, { message: 'Attendance records retrieved.' });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const { studentId, date, status } = validateAttendanceInput(req.body);
  const student = await studentFromId(studentId);
  const { start } = dayRange(date);
  let record = await Attendance.findOne({ student: student._id, date: start });
  const isUpdate = Boolean(record);
  if (record) {
    record.status = status;
    record.markedBy = req.user._id;
    record.markedByName = req.user.name;
  } else {
    record = new Attendance({ student: student._id, date: start, status, markedBy: req.user._id, markedByName: req.user.name });
  }
  await record.save();
  await record.populate('student markedBy');
  await recordActivity({ action: isUpdate ? 'Attendance Updated' : 'Attendance Marked', detail: `${student.fullName} (${student.studentId}) was marked ${status} for ${start.toISOString().slice(0, 10)}.`, module: 'Attendance', actor: req.user });
  return sendSuccess(res, serializeAttendance(record), { statusCode: isUpdate ? 200 : 201, message: isUpdate ? 'Attendance updated.' : 'Attendance marked.' });
});
