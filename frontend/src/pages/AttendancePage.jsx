import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Search } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { EmptyState, ErrorState, LoadingSpinner, StatusBadge } from '../components/common/StateViews';
import { SelectInput, TextInput } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { attendanceService, studentService } from '../services/cmsService';
import { formatDate, getTodayISO } from '../utils/formatters';
import { validateAttendanceForm } from '../utils/validators';

const PAGE_SIZE = 10;

export function AttendancePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [markOpen, setMarkOpen] = useState(false);
  const [form, setForm] = useState({ studentId: '', date: getTodayISO(), status: 'Present' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const canMark = ['Admin', 'Faculty'].includes(user?.role);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [attendance, studentRecords] = await Promise.all([
        attendanceService.list(),
        // Students only view their own records; do not request a privileged
        // student directory just to populate a form they cannot submit.
        canMark ? studentService.list() : Promise.resolve([]),
      ]);
      setRecords(attendance);
      setStudents(studentRecords);
    } catch (err) {
      setError(err.message || 'Unable to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [canMark]);

  useEffect(() => {
    loadData();
    const refresh = () => loadData();
    window.addEventListener('campuscore:data-reset', refresh);
    window.addEventListener('campuscore:data-change', refresh);
    return () => {
      window.removeEventListener('campuscore:data-reset', refresh);
      window.removeEventListener('campuscore:data-change', refresh);
    };
  }, [loadData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter((record) => {
      const isOwnRecord = user?.role !== 'Student' || !user?.studentId || record.studentId === user.studentId;
      const matchSearch = !term || [record.studentId, record.studentName, record.department, record.markedBy].some((value) => String(value || '').toLowerCase().includes(term));
      return isOwnRecord && (!studentFilter || record.studentId === studentFilter) && (!dateFilter || record.date === dateFilter) && (!statusFilter || record.status === statusFilter) && matchSearch;
    });
  }, [records, user?.role, user?.studentId, studentFilter, dateFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedRecords = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => setPage((current) => Math.min(current, totalPages)), [totalPages]);

  const openMarkForm = () => {
    setForm({ studentId: '', date: getTodayISO(), status: 'Present' });
    setFormErrors({});
    setMarkOpen(true);
  };

  const setFormValue = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => ({ ...current, [key]: '' }));
  };

  const markAttendance = async (event) => {
    event.preventDefault();
    const errors = validateAttendanceForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      await attendanceService.mark({ ...form, markedBy: user?.name || 'System Admin' });
      showToast('Attendance saved successfully. An existing entry is updated for the same student and date.');
      setMarkOpen(false);
      await loadData();
      window.dispatchEvent(new CustomEvent('campuscore:data-change'));
    } catch (err) {
      showToast(err.message || 'Unable to save attendance.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5" data-testid="attendance-page">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Attendance</h2>
          <p className="mt-1 text-sm text-slate-600">Review daily attendance and record present or absent status.</p>
        </div>
        {canMark && (
          <button id="attendance-mark-btn" type="button" onClick={openMarkForm} className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
            <CalendarPlus className="h-4 w-4" /> Mark Attendance
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-2 xl:grid-cols-5">
          <label className="relative block xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="attendance-search" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search student, department, or marker..." className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
          </label>
          <select id="attendance-filter-student" value={studentFilter} onChange={(event) => { setStudentFilter(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100">
            <option value="">All students</option>
            {students.map((student) => <option key={student.id} value={student.studentId}>{student.fullName} ({student.studentId})</option>)}
          </select>
          <input id="attendance-filter-date" type="date" value={dateFilter} onChange={(event) => { setDateFilter(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100" aria-label="Filter attendance by date" />
          <select id="attendance-filter-status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100">
            <option value="">All statuses</option><option value="Present">Present</option><option value="Absent">Absent</option>
          </select>
        </div>
        {loading ? <LoadingSpinner label="Loading attendance..." /> : error ? <div className="p-5"><ErrorState message={error} onRetry={loadData} /></div> : filtered.length === 0 ? <EmptyState title="No attendance records found" description="Change filters or mark attendance for a student." /> : (
          <>
            <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-200 text-left"><thead className="bg-slate-50"><tr>{['Student', 'Department', 'Date', 'Status', 'Marked by'].map((label) => <th key={label} className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{pagedRecords.map((record) => <tr key={record.id} className="hover:bg-slate-50/70"><td className="px-4 py-3"><p className="text-sm font-medium text-slate-900">{record.studentName}</p><p className="font-mono text-xs text-slate-500">{record.studentId}</p></td><td className="px-4 py-3 text-sm text-slate-700">{record.department}</td><td className="px-4 py-3 text-sm text-slate-700">{formatDate(record.date)}</td><td className="px-4 py-3"><StatusBadge label={record.status} variant={record.status === 'Present' ? 'success' : 'danger'} /></td><td className="px-4 py-3 text-sm text-slate-700">{record.markedBy}</td></tr>)}</tbody></table></div>
            <Pagination currentPage={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={markOpen} onClose={() => !submitting && setMarkOpen(false)} title="Mark Attendance" subtitle="An existing record for the same student and date will be updated." maxWidth="max-w-lg" testId="attendance-form-modal">
        <form onSubmit={markAttendance} noValidate className="space-y-4">
          <SelectInput id="attendance-student" label="Student" value={form.studentId} onChange={(event) => setFormValue('studentId', event.target.value)} options={students.map((student) => ({ value: student.studentId, label: `${student.fullName} (${student.studentId})` }))} required error={formErrors.studentId} />
          <TextInput id="attendance-date" label="Date" type="date" value={form.date} onChange={(event) => setFormValue('date', event.target.value)} required error={formErrors.date} />
          <SelectInput id="attendance-status" label="Attendance Status" value={form.status} onChange={(event) => setFormValue('status', event.target.value)} options={['Present', 'Absent']} required error={formErrors.status} />
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setMarkOpen(false)} disabled={submitting} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button id="attendance-submit" type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{submitting ? 'Saving...' : 'Save Attendance'}</button></div>
        </form>
      </Modal>
    </section>
  );
}
