import { Course } from '../models/Course.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { recordActivity } from '../utils/activity.js';
import { escapeRegex, getPagination, paginationMeta } from '../utils/query.js';
import { serializeCourse } from '../utils/serializers.js';
import { validateCourseInput } from '../utils/validators.js';

async function findCourseOrThrow(id) {
  const course = await Course.findById(id);
  if (!course) throw new AppError(404, 'Course record was not found.', 'COURSE_NOT_FOUND');
  return course;
}

export const listCourses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.department) filter.department = String(req.query.department).trim();
  if (req.query.q) {
    const pattern = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ courseId: pattern }, { courseName: pattern }, { department: pattern }, { duration: pattern }];
  }
  const [records, total] = await Promise.all([Course.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Course.countDocuments(filter)]);
  return sendSuccess(res, { items: records.map(serializeCourse), pagination: paginationMeta(total, page, limit) }, { message: 'Courses retrieved.' });
});

export const getCourse = asyncHandler(async (req, res) => sendSuccess(res, serializeCourse(await findCourseOrThrow(req.params.id)), { message: 'Course retrieved.' }));

export const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(validateCourseInput(req.body));
  await recordActivity({ action: 'Course Added', detail: `${course.courseId}: ${course.courseName} was added.`, module: 'Courses', actor: req.user });
  return sendSuccess(res, serializeCourse(course), { statusCode: 201, message: 'Course created.' });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await findCourseOrThrow(req.params.id);
  Object.assign(course, validateCourseInput(req.body, { partial: true }));
  await course.save();
  await recordActivity({ action: 'Course Updated', detail: `${course.courseId}: ${course.courseName} was updated.`, module: 'Courses', actor: req.user });
  return sendSuccess(res, serializeCourse(course), { message: 'Course updated.' });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const course = await findCourseOrThrow(req.params.id);
  await course.deleteOne();
  await recordActivity({ action: 'Course Deleted', detail: `${course.courseId}: ${course.courseName} was deleted.`, module: 'Courses', actor: req.user });
  return sendSuccess(res, { id: String(course._id) }, { message: 'Course deleted.' });
});
