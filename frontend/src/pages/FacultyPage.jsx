import { CrudManagementPage } from '../components/common/CrudManagementPage';
import { facultyService } from '../services/cmsService';
import { DEPARTMENTS, DESIGNATIONS } from '../utils/formatters';
import { validateFacultyForm } from '../utils/validators';

const fields = [
  { name: 'facultyId', label: 'Faculty ID', required: true, placeholder: 'FAC2026010', testId: 'faculty-id' },
  { name: 'name', label: 'Full Name', required: true, placeholder: 'Faculty full name', testId: 'faculty-name' },
  { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'faculty@example.edu', testId: 'faculty-email' },
  { name: 'department', label: 'Department', type: 'select', required: true, options: DEPARTMENTS, testId: 'faculty-department' },
  { name: 'designation', label: 'Designation', type: 'select', required: true, options: DESIGNATIONS, testId: 'faculty-designation' },
];

export function FacultyPage() {
  return (
    <CrudManagementPage
      title="Faculty"
      description="Maintain faculty profiles, departments, and teaching designations."
      entityName="Faculty"
      dataTestId="faculty-page"
      service={facultyService}
      validator={validateFacultyForm}
      initialValues={{ facultyId: '', name: '', email: '', department: '', designation: '' }}
      fields={fields}
      searchFields={['facultyId', 'name', 'email', 'department', 'designation']}
      columns={[
        { key: 'facultyId', label: 'Faculty ID', render: (record) => <span className="font-mono text-xs font-semibold text-slate-900">{record.facultyId}</span> },
        { key: 'name', label: 'Faculty Member' },
        { key: 'email', label: 'Email' },
        { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' },
      ]}
      manageRoles={['Admin']}
    />
  );
}
