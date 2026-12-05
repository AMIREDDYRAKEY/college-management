function plain(document) {
  const value = document?.toObject ? document.toObject({ versionKey: false }) : { ...document };
  if (value?._id) value.id = String(value._id);
  return value;
}

function isoDate(value) {
  if (!value) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().slice(0, 10);
}

export function serializeUser(document) {
  const user = plain(document);
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    studentId: user.student?.studentId || user.studentId || null,
    facultyId: user.faculty?.facultyId || user.facultyId || null,
    createdAt: user.createdAt,
  };
}

export function serializeStudent(document) {
  const student = plain(document);
  return { ...student, dob: isoDate(student.dob) };
}

export function serializeFaculty(document) {
  return plain(document);
}

export function serializeCourse(document) {
  return plain(document);
}

export function serializeAttendance(document) {
  const attendance = plain(document);
  const student = attendance.student && typeof attendance.student === 'object' ? plain(attendance.student) : null;
  return {
    ...attendance,
    date: isoDate(attendance.date),
    studentId: student?.studentId || attendance.studentId,
    studentName: student?.fullName || attendance.studentName,
    department: student?.department || attendance.department,
    markedBy: attendance.markedByName || attendance.markedBy?.name || attendance.markedBy,
  };
}

export function serializeFee(document) {
  const fee = plain(document);
  const student = fee.student && typeof fee.student === 'object' ? plain(fee.student) : null;
  const payments = (fee.payments || []).map((payment) => {
    const value = plain(payment);
    return { ...value, id: value.id || (value._id ? String(value._id) : undefined) };
  });
  return {
    ...fee,
    payments,
    dueDate: isoDate(fee.dueDate),
    studentId: student?.studentId || fee.studentId,
    studentName: student?.fullName || fee.studentName,
    course: student?.course || fee.course,
  };
}

export function serializeActivity(document) {
  const activity = plain(document);
  return {
    ...activity,
    timestamp: activity.createdAt || activity.timestamp,
    actor: activity.actor?.name || activity.actorName || null,
  };
}
