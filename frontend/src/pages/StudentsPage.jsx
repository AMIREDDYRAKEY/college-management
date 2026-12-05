import { CrudManagementPage } from '../components/common/CrudManagementPage';
import { studentService } from '../services/cmsService';
import { DEPARTMENTS, GENDERS, YEARS, formatDate } from '../utils/formatters';
import { validateStudentForm } from '../utils/validators';

const COURSE_OPTIONS = [
  'B.Tech Computer Science',
  'B.Tech Information Technology',
  'B.Tech Electronics & VLSI',
  'B.Tech Mechanical Systems',
  'MBA Technology Management',
  'M.Tech Software Quality & AI',
  'BBA Digital Operations',
];

const fields = [
  { name: 'studentId', label: 'Student ID', required: true, placeholder: 'STU2026010', testId: 'student-id' },
  { name: 'fullName', label: 'Full Name', required: true, placeholder: 'Student full name', testId: 'student-full-name' },
  { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'student@example.edu', testId: 'student-email' },
  { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, placeholder: '10 digit mobile number', max: 10, testId: 'student-mobile' },
  { name: 'department', label: 'Department', type: 'select', required: true, options: DEPARTMENTS, testId: 'student-department' },
  { name: 'course', label: 'Course', type: 'select', required: true, options: COURSE_OPTIONS, testId: 'student-course' },
  { name: 'year', label: 'Year', type: 'select', required: true, options: YEARS, testId: 'student-year' },
  { name: 'gender', label: 'Gender', type: 'select', required: true, options: GENDERS, testId: 'student-gender' },
  { name: 'dob', label: 'Date of Birth', type: 'date', required: true, testId: 'student-dob' },
];

export function StudentsPage() {
  return (
    <CrudManagementPage
      title="Students"
      description="Manage enrolled students, their academic profile, and contact information."
      entityName="Student"
      dataTestId="students-page"
      service={studentService}
      validator={validateStudentForm}
      initialValues={{ studentId: '', fullName: '', email: '', mobile: '', department: '', course: '', year: '', gender: '', dob: '' }}
      fields={fields}
      searchFields={['studentId', 'fullName', 'email', 'department', 'course']}
      columns={[
        { key: 'studentId', label: 'Student ID', render: (record) => <span className="font-mono text-xs font-semibold text-slate-900">{record.studentId}</span> },
        { key: 'fullName', label: 'Student' },
        { key: 'department', label: 'Department' },
        { key: 'course', label: 'Course' },
        { key: 'year', label: 'Year' },
        { key: 'dob', label: 'Date of Birth', render: (record) => formatDate(record.dob) },
      ]}
      formatValue={(value) => value || '—'}
      manageRoles={['Admin', 'Faculty']}
    />
  );
}
