import { Faculty } from '../models/Faculty.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { recordActivity } from '../utils/activity.js';
import { escapeRegex, getPagination, paginationMeta } from '../utils/query.js';
import { serializeFaculty } from '../utils/serializers.js';
import { validateFacultyInput } from '../utils/validators.js';

async function findFacultyOrThrow(id) {
  const faculty = await Faculty.findById(id);
  if (!faculty) throw new AppError(404, 'Faculty record was not found.', 'FACULTY_NOT_FOUND');
  return faculty;
}

export const listFaculty = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.department) filter.department = String(req.query.department).trim();
  if (req.query.designation) filter.designation = String(req.query.designation).trim();
  if (req.query.q) {
    const pattern = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ facultyId: pattern }, { name: pattern }, { email: pattern }, { department: pattern }];
  }
  const [records, total] = await Promise.all([Faculty.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Faculty.countDocuments(filter)]);
  return sendSuccess(res, { items: records.map(serializeFaculty), pagination: paginationMeta(total, page, limit) }, { message: 'Faculty records retrieved.' });
});

export const getFaculty = asyncHandler(async (req, res) => sendSuccess(res, serializeFaculty(await findFacultyOrThrow(req.params.id)), { message: 'Faculty record retrieved.' }));

export const createFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.create(validateFacultyInput(req.body));
  await recordActivity({ action: 'Faculty Added', detail: `${faculty.name} (${faculty.facultyId}) joined ${faculty.department}.`, module: 'Faculty', actor: req.user });
  return sendSuccess(res, serializeFaculty(faculty), { statusCode: 201, message: 'Faculty record created.' });
});

export const updateFaculty = asyncHandler(async (req, res) => {
  const faculty = await findFacultyOrThrow(req.params.id);
  Object.assign(faculty, validateFacultyInput(req.body, { partial: true }));
  await faculty.save();
  await recordActivity({ action: 'Faculty Updated', detail: `${faculty.name} (${faculty.facultyId}) was updated.`, module: 'Faculty', actor: req.user });
  return sendSuccess(res, serializeFaculty(faculty), { message: 'Faculty record updated.' });
});

export const deleteFaculty = asyncHandler(async (req, res) => {
  const faculty = await findFacultyOrThrow(req.params.id);
  await Promise.all([User.updateMany({ faculty: faculty._id }, { $set: { faculty: null } }), faculty.deleteOne()]);
  await recordActivity({ action: 'Faculty Deleted', detail: `${faculty.name} (${faculty.facultyId}) was removed.`, module: 'Faculty', actor: req.user });
  return sendSuccess(res, { id: String(faculty._id) }, { message: 'Faculty record deleted.' });
});
