const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[0-9]{10}$/;
const CODE_ID_REGEX = /^[A-Za-z0-9_-]{3,20}$/;
const USERNAME_REGEX = /^[A-Za-z0-9._@-]{3,80}$/;

export function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

export function validateEmail(email, label = 'Email') {
  const trimmed = String(email || '').trim();
  if (!trimmed) return `${label} is required.`;
  if (!EMAIL_REGEX.test(trimmed)) return `Enter a valid ${label.toLowerCase()} address.`;
  return '';
}

export function validateLoginForm({ identifier, password }) {
  const errors = {};
  const trimmedId = String(identifier || '').trim();

  if (!trimmedId) {
    errors.identifier = 'Email or username is required.';
  } else if (trimmedId.includes('@')) {
    if (!EMAIL_REGEX.test(trimmedId)) {
      errors.identifier = 'Enter a valid email address.';
    }
  } else if (!USERNAME_REGEX.test(trimmedId) || trimmedId.length < 3) {
    errors.identifier = 'Username must be at least 3 valid characters.';
  }

  if (isBlank(password)) {
    errors.password = 'Password is required.';
  } else if (String(password).length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function validateStudentForm(values, existingStudents = [], editingId = null) {
  const errors = {};
  const studentId = String(values.studentId || '').trim();
  const fullName = String(values.fullName || '').trim();
  const email = String(values.email || '').trim();
  const mobile = String(values.mobile || '').trim();
  const department = String(values.department || '').trim();
  const course = String(values.course || '').trim();
  const year = String(values.year || '').trim();
  const gender = String(values.gender || '').trim();
  const dob = String(values.dob || '').trim();

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else if (!CODE_ID_REGEX.test(studentId)) {
    errors.studentId = 'Student ID must be 3–20 alphanumeric characters.';
  } else if (
    existingStudents.some(
      (s) => s.id !== editingId && s.studentId.toLowerCase() === studentId.toLowerCase()
    )
  ) {
    errors.studentId = 'Student ID already exists.';
  }

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = 'Full name must be between 2 and 80 characters.';
  }

  const emailError = validateEmail(email, 'Email');
  if (emailError) {
    errors.email = emailError;
  } else if (
    existingStudents.some(
      (s) => s.id !== editingId && s.email.toLowerCase() === email.toLowerCase()
    )
  ) {
    errors.email = 'Email address is already registered to another student.';
  }

  if (!mobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (!PHONE_REGEX.test(mobile)) {
    errors.mobile = 'Mobile number must be exactly 10 digits.';
  }

  if (!department) errors.department = 'Department is required.';
  if (!course) errors.course = 'Course is required.';
  if (!year) errors.year = 'Year is required.';
  if (!gender) errors.gender = 'Gender is required.';

  if (!dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const parsed = new Date(dob);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(parsed.getTime())) {
      errors.dob = 'Enter a valid date of birth.';
    } else if (parsed >= today) {
      errors.dob = 'Date of birth cannot be today or in the future.';
    } else {
      const age = today.getFullYear() - parsed.getFullYear();
      if (age < 15 || age > 80) {
        errors.dob = 'Student age must be between 15 and 80 years.';
      }
    }
  }

  return errors;
}

export function validateFacultyForm(values, existingFaculty = [], editingId = null) {
  const errors = {};
  const facultyId = String(values.facultyId || '').trim();
  const name = String(values.name || '').trim();
  const email = String(values.email || '').trim();
  const department = String(values.department || '').trim();
  const designation = String(values.designation || '').trim();

  if (!facultyId) {
    errors.facultyId = 'Faculty ID is required.';
  } else if (!CODE_ID_REGEX.test(facultyId)) {
    errors.facultyId = 'Faculty ID must be 3–20 alphanumeric characters.';
  } else if (
    existingFaculty.some(
      (f) => f.id !== editingId && f.facultyId.toLowerCase() === facultyId.toLowerCase()
    )
  ) {
    errors.facultyId = 'Faculty ID already exists.';
  }

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2 || name.length > 80) {
    errors.name = 'Name must be between 2 and 80 characters.';
  }

  const emailError = validateEmail(email, 'Email');
  if (emailError) {
    errors.email = emailError;
  } else if (
    existingFaculty.some(
      (f) => f.id !== editingId && f.email.toLowerCase() === email.toLowerCase()
    )
  ) {
    errors.email = 'Email address is already registered to another faculty member.';
  }

  if (!department) errors.department = 'Department is required.';
  if (!designation) errors.designation = 'Designation is required.';

  return errors;
}

export function validateCourseForm(values, existingCourses = [], editingId = null) {
  const errors = {};
  const courseId = String(values.courseId || '').trim();
  const courseName = String(values.courseName || '').trim();
  const department = String(values.department || '').trim();
  const duration = String(values.duration || '').trim();
  const creditsNum = Number(values.credits);

  if (!courseId) {
    errors.courseId = 'Course ID is required.';
  } else if (!CODE_ID_REGEX.test(courseId)) {
    errors.courseId = 'Course ID must be 3–20 alphanumeric characters.';
  } else if (
    existingCourses.some(
      (c) => c.id !== editingId && c.courseId.toLowerCase() === courseId.toLowerCase()
    )
  ) {
    errors.courseId = 'Course ID already exists.';
  }

  if (!courseName) {
    errors.courseName = 'Course name is required.';
  } else if (courseName.length < 2 || courseName.length > 100) {
    errors.courseName = 'Course name must be between 2 and 100 characters.';
  }

  if (!department) errors.department = 'Department is required.';
  if (!duration) errors.duration = 'Duration is required.';

  if (isBlank(values.credits)) {
    errors.credits = 'Credits are required.';
  } else if (!Number.isInteger(creditsNum) || creditsNum < 1 || creditsNum > 200) {
    errors.credits = 'Credits must be a whole number between 1 and 200.';
  }

  return errors;
}

export function validateAttendanceForm(values) {
  const errors = {};
  if (isBlank(values.studentId)) errors.studentId = 'Please select a student.';
  if (isBlank(values.date)) errors.date = 'Date is required.';
  if (!['Present', 'Absent'].includes(values.status)) {
    errors.status = 'Select Present or Absent.';
  }
  return errors;
}

export function validateFeeForm(values) {
  const errors = {};
  if (isBlank(values.studentId)) errors.studentId = 'Please select a student.';
  if (isBlank(values.title)) {
    errors.title = 'Fee description is required.';
  } else if (String(values.title).trim().length < 3) {
    errors.title = 'Description must be at least 3 characters.';
  }

  const amount = Number(values.totalAmount);
  if (isBlank(values.totalAmount)) {
    errors.totalAmount = 'Total amount is required.';
  } else if (Number.isNaN(amount) || amount <= 0 || amount > 1000000) {
    errors.totalAmount = 'Amount must be between 1 and 1,000,000.';
  }

  if (isBlank(values.dueDate)) errors.dueDate = 'Due date is required.';
  return errors;
}

export function validatePaymentForm(values, remainingBalance) {
  const errors = {};
  const amount = Number(values.amount);
  if (isBlank(values.amount)) {
    errors.amount = 'Payment amount is required.';
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Payment amount must be greater than 0.';
  } else if (amount > remainingBalance) {
    errors.amount = `Payment cannot exceed remaining balance (${remainingBalance}).`;
  }

  if (isBlank(values.method)) errors.method = 'Select a payment method.';
  return errors;
}
