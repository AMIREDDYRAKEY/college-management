import { Activity } from '../models/Activity.js';
import { Attendance } from '../models/Attendance.js';
import { Course } from '../models/Course.js';
import { Faculty } from '../models/Faculty.js';
import { Fee } from '../models/Fee.js';
import { Student } from '../models/Student.js';
import { User } from '../models/User.js';

const courses = [
  ['CS101', 'B.Tech Computer Science', 'Computer Science', '4 Years', 160],
  ['IT201', 'B.Tech Information Technology', 'Information Technology', '4 Years', 156],
  ['EC301', 'B.Tech Electronics & VLSI', 'Electronics & Communication', '4 Years', 164],
  ['ME105', 'B.Tech Mechanical Systems', 'Mechanical Engineering', '4 Years', 162],
  ['MBA401', 'MBA Technology Management', 'Business Administration', '2 Years', 96],
].map(([courseId, courseName, department, duration, credits]) => ({ courseId, courseName, department, duration, credits }));

const faculty = [
  ['FAC2026001', 'Dr. Arvind Narayanan', 'arvind.n@campuscore.edu', 'Computer Science', 'Professor'],
  ['FAC2026002', 'Prof. Meera Deshmukh', 'meera.d@campuscore.edu', 'Information Technology', 'Associate Professor'],
  ['FAC2026003', 'Dr. Raghavendra Iyer', 'raghav.i@campuscore.edu', 'Electronics & Communication', 'Professor'],
  ['FAC2026004', 'Kavita Sengupta', 'kavita.s@campuscore.edu', 'Business Administration', 'Assistant Professor'],
].map(([facultyId, name, email, department, designation]) => ({ facultyId, name, email, department, designation }));

const students = [
  ['STU2026001', 'Aarav Sharma', 'aarav.sharma@student.campuscore.edu', '9876543210', 'Computer Science', 'B.Tech Computer Science', '3rd Year', 'Male', '2004-05-14'],
  ['STU2026002', 'Priya Nair', 'priya.nair@student.campuscore.edu', '9823456712', 'Information Technology', 'B.Tech Information Technology', '2nd Year', 'Female', '2005-08-22'],
  ['STU2026003', 'Rohan Verma', 'rohan.verma@student.campuscore.edu', '9765432109', 'Electronics & Communication', 'B.Tech Electronics & VLSI', '4th Year', 'Male', '2003-11-09'],
  ['STU2026004', 'Ananya Chatterjee', 'ananya.c@student.campuscore.edu', '9811223344', 'Computer Science', 'B.Tech Computer Science', '1st Year', 'Female', '2006-02-19'],
  ['STU2026005', 'Karthik Reddy', 'karthik.reddy@student.campuscore.edu', '9845012345', 'Mechanical Engineering', 'B.Tech Mechanical Systems', '3rd Year', 'Male', '2004-09-03'],
  ['STU2026006', 'Sneha Patel', 'sneha.p@student.campuscore.edu', '9898765432', 'Business Administration', 'MBA Technology Management', '1st Year', 'Female', '2002-07-28'],
].map(([studentId, fullName, email, mobile, department, course, year, gender, dob]) => ({ studentId, fullName, email, mobile, department, course, year, gender, dob }));

const atMidnight = (date) => new Date(`${date}T00:00:00.000Z`);

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([Activity.deleteMany({}), Attendance.deleteMany({}), Fee.deleteMany({}), User.deleteMany({}), Student.deleteMany({}), Faculty.deleteMany({}), Course.deleteMany({})]);
  } else if (await User.exists({})) {
    return { seeded: false, reason: 'Database already contains users. Use npm run reset to reseed.' };
  }

  const [courseDocs, facultyDocs, studentDocs] = await Promise.all([Course.insertMany(courses), Faculty.insertMany(faculty), Student.insertMany(students)]);
  const admin = await new User({
    name: 'System Administrator', username: 'admin', email: 'admin@campuscore.edu',
    password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMeBeforeDeployment!123', role: 'Admin',
  }).save();
  const facultyUser = await new User({
    name: facultyDocs[0].name, username: 'faculty', email: 'faculty@campuscore.edu',
    password: process.env.SEED_FACULTY_PASSWORD || 'ChangeMeBeforeDeployment!123', role: 'Faculty', faculty: facultyDocs[0]._id,
  }).save();
  const studentUser = await new User({
    name: studentDocs[0].fullName, username: 'student', email: 'student@campuscore.edu',
    password: process.env.SEED_STUDENT_PASSWORD || 'ChangeMeBeforeDeployment!123', role: 'Student', student: studentDocs[0]._id,
  }).save();

  const today = new Date();
  const yesterday = new Date(today); yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  await Attendance.insertMany(studentDocs.map((student, index) => ({
    student: student._id, date: atMidnight(index < 4 ? today.toISOString().slice(0, 10) : yesterday.toISOString().slice(0, 10)),
    status: index === 2 || index === 5 ? 'Absent' : 'Present', markedBy: facultyUser._id, markedByName: facultyUser.name,
  })));
  await Fee.insertMany([
    { student: studentDocs[0]._id, title: 'Semester 5 Tuition Fee', totalAmount: 60000, paidAmount: 60000, dueDate: atMidnight('2026-07-15'), status: 'Paid', payments: [{ amount: 60000, method: 'UPI (Simulated)', note: 'Seed payment', reference: 'SIM-SEED-001', recordedBy: admin._id }] },
    { student: studentDocs[1]._id, title: 'Semester 3 Tuition Fee', totalAmount: 58000, paidAmount: 25000, dueDate: atMidnight('2026-07-15'), status: 'Partial', payments: [{ amount: 25000, method: 'Net Banking (Simulated)', note: 'Seed payment', reference: 'SIM-SEED-002', recordedBy: admin._id }] },
    { student: studentDocs[2]._id, title: 'Semester 7 Tuition Fee', totalAmount: 62000, paidAmount: 0, dueDate: atMidnight('2026-07-15'), status: 'Pending' },
  ]);
  await Activity.insertMany([
    { action: 'Database Seeded', detail: 'A dedicated test dataset was created.', module: 'System', actor: admin._id, actorName: admin.name },
    { action: 'Student Added', detail: `${studentDocs[0].fullName} (${studentDocs[0].studentId}) is available for test execution.`, module: 'Students', actor: admin._id, actorName: admin.name },
    { action: 'Attendance Marked', detail: 'Seed attendance records were created.', module: 'Attendance', actor: facultyUser._id, actorName: facultyUser.name },
  ]);

  return { seeded: true, users: 3, students: studentDocs.length, faculty: facultyDocs.length, courses: courseDocs.length };
}
