import { CrudManagementPage } from '../components/common/CrudManagementPage';
import { courseService } from '../services/cmsService';
import { DEPARTMENTS } from '../utils/formatters';
import { validateCourseForm } from '../utils/validators';

const fields = [
  { name: 'courseId', label: 'Course ID', required: true, placeholder: 'CS601', testId: 'course-id' },
  { name: 'courseName', label: 'Course Name', required: true, placeholder: 'B.Tech Computer Science', testId: 'course-name' },
  { name: 'department', label: 'Department', type: 'select', required: true, options: DEPARTMENTS, testId: 'course-department' },
  { name: 'duration', label: 'Duration', required: true, placeholder: '4 Years', testId: 'course-duration' },
  { name: 'credits', label: 'Credits', type: 'number', required: true, min: 1, max: 200, placeholder: '160', testId: 'course-credits' },
];

export function CoursesPage() {
  return (
    <CrudManagementPage
      title="Courses"
      description="Set up the academic programs offered by the college."
      entityName="Course"
      dataTestId="courses-page"
      service={courseService}
      validator={validateCourseForm}
      initialValues={{ courseId: '', courseName: '', department: '', duration: '', credits: '' }}
      fields={fields}
      searchFields={['courseId', 'courseName', 'department', 'duration']}
      columns={[
        { key: 'courseId', label: 'Course ID', render: (record) => <span className="font-mono text-xs font-semibold text-slate-900">{record.courseId}</span> },
        { key: 'courseName', label: 'Course' },
        { key: 'department', label: 'Department' },
        { key: 'duration', label: 'Duration' },
        { key: 'credits', label: 'Credits', render: (record) => <span className="font-semibold text-slate-900">{record.credits}</span> },
      ]}
      manageRoles={['Admin', 'Faculty']}
    />
  );
}
