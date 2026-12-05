import { Activity } from '../models/Activity.js';
import { Attendance } from '../models/Attendance.js';
import { Course } from '../models/Course.js';
import { Faculty } from '../models/Faculty.js';
import { Fee } from '../models/Fee.js';
import { Student } from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { serializeActivity } from '../utils/serializers.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const isStudent = req.user.role === 'Student';
  if (isStudent && !req.user.student) throw new AppError(403, 'This student account is not linked to a student record.', 'FORBIDDEN');
  const scopedFilter = isStudent ? { student: req.user.student } : {};

  const [totalStudents, totalFaculty, totalCourses, totalAttendance, presentCount, feeStats, activities] = await Promise.all([
    isStudent ? 1 : Student.countDocuments(),
    Faculty.countDocuments(),
    Course.countDocuments({ isActive: true }),
    Attendance.countDocuments(scopedFilter),
    Attendance.countDocuments({ ...scopedFilter, status: 'Present' }),
    Fee.aggregate([
      { $match: scopedFilter },
      { $group: { _id: null, totalExpected: { $sum: '$totalAmount' }, collected: { $sum: '$paidAmount' } } },
    ]),
    Activity.find().sort({ createdAt: -1 }).limit(10).populate('actor', 'name').lean(),
  ]);

  const totals = feeStats[0] || { totalExpected: 0, collected: 0 };
  const pending = Math.max(0, Number(totals.totalExpected) - Number(totals.collected));
  const attendanceRate = totalAttendance ? Math.round((presentCount / totalAttendance) * 100) : 0;
  const collectionRate = totals.totalExpected ? Math.round((Number(totals.collected) / Number(totals.totalExpected)) * 100) : 0;

  return sendSuccess(res, {
    totalStudents,
    totalFaculty,
    totalCourses,
    attendance: { totalRecords: totalAttendance, presentCount, absentCount: totalAttendance - presentCount, rate: attendanceRate },
    fees: { totalExpected: totals.totalExpected, collected: totals.collected, pending, collectionRate },
    recentActivities: activities.map(serializeActivity),
  }, { message: 'Dashboard summary retrieved.' });
});
