import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^[A-Za-z0-9_-]{3,20}$/;
const MOBILE_PATTERN = /^\d{10}$/;
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object || {}, key);

function validationError(errors) {
  const error = new AppError(400, 'One or more fields are invalid.', 'VALIDATION_ERROR');
  error.details = errors;
  throw error;
}

function stringValue(source, field, errors, { required = false, min = 0, max = 500, pattern, label = field } = {}) {
  const value = source?.[field];
  if (value === undefined || value === null || String(value).trim() === '') {
    if (required) errors[field] = `${label} is required.`;
    return undefined;
  }
  const cleaned = String(value).trim();
  if (cleaned.length < min || cleaned.length > max) errors[field] = `${label} must be between ${min} and ${max} characters.`;
  else if (pattern && !pattern.test(cleaned)) errors[field] = `${label} has an invalid format.`;
  return cleaned;
}

function dateValue(source, field, errors, { required = false, label = field } = {}) {
  const value = source?.[field];
  if (!value) {
    if (required) errors[field] = `${label} is required.`;
    return undefined;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    errors[field] = `${label} is invalid.`;
    return undefined;
  }
  return parsed;
}

function wholeNumber(source, field, errors, { required = false, min = 1, max = Number.MAX_SAFE_INTEGER, label = field } = {}) {
  const value = source?.[field];
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = `${label} is required.`;
    return undefined;
  }
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < min || numeric > max) errors[field] = `${label} must be a whole number between ${min} and ${max}.`;
  return numeric;
}

function positiveNumber(source, field, errors, { required = false, min = 0.01, max = Number.MAX_SAFE_INTEGER, label = field } = {}) {
  const value = source?.[field];
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = `${label} is required.`;
    return undefined;
  }
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < min || numeric > max) errors[field] = `${label} must be between ${min} and ${max}.`;
  return numeric;
}

export function validateLoginInput(body = {}) {
  const errors = {};
  const identifier = stringValue(body, 'identifier', errors, { required: true, min: 3, max: 120, label: 'Email or username' });
  const password = stringValue(body, 'password', errors, { required: true, min: 8, max: 200, label: 'Password' });
  if (Object.keys(errors).length) validationError(errors);
  return { identifier: identifier.toLowerCase(), password };
}

export function validateRegistrationInput(body = {}) {
  const errors = {};
  const name = stringValue(body, 'name', errors, { required: true, min: 2, max: 80, label: 'Name' });
  const username = stringValue(body, 'username', errors, { required: true, min: 3, max: 80, pattern: /^[A-Za-z0-9._@-]+$/, label: 'Username' });
  const email = stringValue(body, 'email', errors, { required: true, min: 5, max: 120, pattern: EMAIL_PATTERN, label: 'Email' });
  const password = stringValue(body, 'password', errors, { required: true, min: 8, max: 200, label: 'Password' });
  const role = stringValue(body, 'role', errors, { required: true, min: 5, max: 10, label: 'Role' });
  if (role && !['Admin', 'Faculty', 'Student'].includes(role)) errors.role = 'Role must be Admin, Faculty, or Student.';
  if (Object.keys(errors).length) validationError(errors);
  return { name, username: username.toLowerCase(), email: email.toLowerCase(), password, role };
}

export function validateStudentInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const result = {};
  const required = (field) => !partial || hasOwn(body, field);
  if (required('studentId')) {
    const value = stringValue(body, 'studentId', errors, { required: true, min: 3, max: 20, pattern: CODE_PATTERN, label: 'Student ID' });
    if (value) result.studentId = value.toUpperCase();
  }
  if (required('fullName')) result.fullName = stringValue(body, 'fullName', errors, { required: true, min: 2, max: 80, label: 'Full name' });
  if (required('email')) {
    const value = stringValue(body, 'email', errors, { required: true, min: 5, max: 120, pattern: EMAIL_PATTERN, label: 'Email' });
    if (value) result.email = value.toLowerCase();
  }
  if (required('mobile')) result.mobile = stringValue(body, 'mobile', errors, { required: true, min: 10, max: 10, pattern: MOBILE_PATTERN, label: 'Mobile number' });
  if (required('department')) result.department = stringValue(body, 'department', errors, { required: true, min: 2, max: 100, label: 'Department' });
  if (required('course')) result.course = stringValue(body, 'course', errors, { required: true, min: 2, max: 120, label: 'Course' });
  if (required('year')) {
    const value = stringValue(body, 'year', errors, { required: true, min: 8, max: 12, label: 'Year' });
    if (value && !['1st Year', '2nd Year', '3rd Year', '4th Year'].includes(value)) errors.year = 'Year must be between 1st Year and 4th Year.';
    result.year = value;
  }
  if (required('gender')) {
    const value = stringValue(body, 'gender', errors, { required: true, min: 4, max: 10, label: 'Gender' });
    if (value && !['Male', 'Female', 'Other'].includes(value)) errors.gender = 'Gender must be Male, Female, or Other.';
    result.gender = value;
  }
  if (required('dob')) {
    const value = dateValue(body, 'dob', errors, { required: true, label: 'Date of birth' });
    if (value) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const birthdayThisYear = new Date(today.getFullYear(), value.getMonth(), value.getDate());
      const age = today.getFullYear() - value.getFullYear() - (today < birthdayThisYear ? 1 : 0);
      if (value >= today || age < 15 || age > 80) errors.dob = 'Student age must be between 15 and 80 years.';
      result.dob = value;
    }
  }
  if (Object.keys(errors).length) validationError(errors);
  return result;
}

export function validateFacultyInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const result = {};
  const required = (field) => !partial || hasOwn(body, field);
  if (required('facultyId')) {
    const value = stringValue(body, 'facultyId', errors, { required: true, min: 3, max: 20, pattern: CODE_PATTERN, label: 'Faculty ID' });
    if (value) result.facultyId = value.toUpperCase();
  }
  if (required('name')) result.name = stringValue(body, 'name', errors, { required: true, min: 2, max: 80, label: 'Name' });
  if (required('email')) {
    const value = stringValue(body, 'email', errors, { required: true, min: 5, max: 120, pattern: EMAIL_PATTERN, label: 'Email' });
    if (value) result.email = value.toLowerCase();
  }
  if (required('department')) result.department = stringValue(body, 'department', errors, { required: true, min: 2, max: 100, label: 'Department' });
  if (required('designation')) result.designation = stringValue(body, 'designation', errors, { required: true, min: 2, max: 100, label: 'Designation' });
  if (Object.keys(errors).length) validationError(errors);
  return result;
}

export function validateCourseInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const result = {};
  const required = (field) => !partial || hasOwn(body, field);
  if (required('courseId')) {
    const value = stringValue(body, 'courseId', errors, { required: true, min: 3, max: 20, pattern: CODE_PATTERN, label: 'Course ID' });
    if (value) result.courseId = value.toUpperCase();
  }
  if (required('courseName')) result.courseName = stringValue(body, 'courseName', errors, { required: true, min: 2, max: 120, label: 'Course name' });
  if (required('department')) result.department = stringValue(body, 'department', errors, { required: true, min: 2, max: 100, label: 'Department' });
  if (required('duration')) result.duration = stringValue(body, 'duration', errors, { required: true, min: 2, max: 50, label: 'Duration' });
  if (required('credits')) result.credits = wholeNumber(body, 'credits', errors, { required: true, min: 1, max: 200, label: 'Credits' });
  if (Object.keys(errors).length) validationError(errors);
  return result;
}

export function validateAttendanceInput(body = {}) {
  const errors = {};
  const studentId = stringValue(body, 'studentId', errors, { required: true, min: 3, max: 20, pattern: CODE_PATTERN, label: 'Student ID' });
  const date = dateValue(body, 'date', errors, { required: true, label: 'Attendance date' });
  const status = stringValue(body, 'status', errors, { required: true, min: 6, max: 7, label: 'Attendance status' });
  if (status && !['Present', 'Absent'].includes(status)) errors.status = 'Attendance status must be Present or Absent.';
  if (Object.keys(errors).length) validationError(errors);
  return { studentId: studentId?.toUpperCase(), date, status };
}

export function validateFeeInput(body = {}) {
  const errors = {};
  const studentId = stringValue(body, 'studentId', errors, { required: true, min: 3, max: 20, pattern: CODE_PATTERN, label: 'Student ID' });
  const title = stringValue(body, 'title', errors, { required: true, min: 3, max: 120, label: 'Fee description' });
  const totalAmount = positiveNumber(body, 'totalAmount', errors, { required: true, min: 1, max: 1000000, label: 'Total amount' });
  const dueDate = dateValue(body, 'dueDate', errors, { required: true, label: 'Due date' });
  if (Object.keys(errors).length) validationError(errors);
  return { studentId: studentId?.toUpperCase(), title, totalAmount, dueDate };
}

export function validatePaymentInput(body = {}) {
  const errors = {};
  const amount = positiveNumber(body, 'amount', errors, { required: true, min: 1, max: 1000000, label: 'Payment amount' });
  const method = stringValue(body, 'method', errors, { required: true, min: 2, max: 100, label: 'Payment method' });
  const note = stringValue(body, 'note', errors, { required: false, min: 0, max: 500, label: 'Payment note' }) || '';
  if (Object.keys(errors).length) validationError(errors);
  return { amount, method, note };
}
