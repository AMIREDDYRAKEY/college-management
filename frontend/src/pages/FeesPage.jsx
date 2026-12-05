import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreditCard, Eye, Plus, Search } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { EmptyState, ErrorState, LoadingSpinner, StatusBadge } from '../components/common/StateViews';
import { SelectInput, TextInput } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { feeService, studentService } from '../services/cmsService';
import { PAYMENT_METHODS, formatCurrency, formatDate, getTodayISO } from '../utils/formatters';
import { validateFeeForm, validatePaymentForm } from '../utils/validators';

const PAGE_SIZE = 8;

const emptyFee = { studentId: '', title: '', totalAmount: '', dueDate: '' };
const emptyPayment = { amount: '', method: '', note: '' };

function feeVariant(status) {
  if (status === 'Paid') return 'success';
  if (status === 'Partial') return 'info';
  return 'warning';
}

export function FeesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feeOpen, setFeeOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);
  const [feeForm, setFeeForm] = useState(emptyFee);
  const [paymentForm, setPaymentForm] = useState(emptyPayment);
  const [feeErrors, setFeeErrors] = useState({});
  const [paymentErrors, setPaymentErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const canManage = ['Admin', 'Faculty'].includes(user?.role);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [feeRecords, studentRecords] = await Promise.all([
        feeService.list(),
        // A student can read only their fee records and never sees the
        // directory that is needed to create a fee for somebody else.
        canManage ? studentService.list() : Promise.resolve([]),
      ]);
      setFees(feeRecords);
      setStudents(studentRecords);
    } catch (err) {
      setError(err.message || 'Unable to load fee records.');
    } finally {
      setLoading(false);
    }
  }, [canManage]);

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
    return fees.filter((fee) => {
      const isOwnFee = user?.role !== 'Student' || !user?.studentId || fee.studentId === user.studentId;
      const matchesText = !term || [fee.studentId, fee.studentName, fee.course, fee.title, fee.status].some((value) => String(value || '').toLowerCase().includes(term));
      return isOwnFee && matchesText && (!statusFilter || fee.status === statusFilter);
    });
  }, [fees, search, statusFilter, user?.role, user?.studentId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedFees = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => setPage((current) => Math.min(current, totalPages)), [totalPages]);

  const openFeeForm = () => {
    setFeeForm({ ...emptyFee, dueDate: getTodayISO() });
    setFeeErrors({});
    setFeeOpen(true);
  };

  const openPayment = (fee) => {
    setPaymentTarget(fee);
    setPaymentForm({ ...emptyPayment, amount: String(Math.max(0, Number(fee.totalAmount) - Number(fee.paidAmount))) });
    setPaymentErrors({});
  };

  const setFeeValue = (key, value) => {
    setFeeForm((current) => ({ ...current, [key]: value }));
    setFeeErrors((current) => ({ ...current, [key]: '' }));
  };

  const setPaymentValue = (key, value) => {
    setPaymentForm((current) => ({ ...current, [key]: value }));
    setPaymentErrors((current) => ({ ...current, [key]: '' }));
  };

  const createFee = async (event) => {
    event.preventDefault();
    const errors = validateFeeForm(feeForm);
    setFeeErrors(errors);
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      await feeService.create(feeForm);
      showToast('Fee record created successfully.');
      setFeeOpen(false);
      await loadData();
      window.dispatchEvent(new CustomEvent('campuscore:data-change'));
    } catch (err) {
      showToast(err.message || 'Unable to create fee record.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const recordPayment = async (event) => {
    event.preventDefault();
    if (!paymentTarget) return;
    const remaining = Math.max(0, Number(paymentTarget.totalAmount) - Number(paymentTarget.paidAmount));
    const errors = validatePaymentForm(paymentForm, remaining);
    setPaymentErrors(errors);
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      await feeService.recordPayment(paymentTarget.id, paymentForm);
      showToast('Simulated payment recorded successfully.');
      setPaymentTarget(null);
      await loadData();
      window.dispatchEvent(new CustomEvent('campuscore:data-change'));
    } catch (err) {
      showToast(err.message || 'Unable to record payment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5" data-testid="fees-page">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h2 className="text-xl font-bold tracking-tight text-slate-900">Fees</h2><p className="mt-1 text-sm text-slate-600">Create fee records and record simulated payments without a real payment gateway.</p></div>
        {canManage && <button id="fee-add-btn" type="button" onClick={openFeeForm} className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"><Plus className="h-4 w-4" /> Add Fee Record</button>}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="fee-search" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search student, course, or fee..." className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100" /></label>
          <select id="fee-status-filter" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"><option value="">All statuses</option><option value="Paid">Paid</option><option value="Partial">Partial</option><option value="Pending">Pending</option></select>
        </div>
        {loading ? <LoadingSpinner label="Loading fee records..." /> : error ? <div className="p-5"><ErrorState message={error} onRetry={loadData} /></div> : filtered.length === 0 ? <EmptyState title="No fee records found" description="Change filters or add a fee record." /> : <><div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-200 text-left"><thead className="bg-slate-50"><tr>{['Student', 'Fee', 'Due date', 'Total', 'Paid', 'Status', 'Actions'].map((label) => <th key={label} className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{pagedFees.map((fee) => { const remaining = Math.max(0, Number(fee.totalAmount) - Number(fee.paidAmount)); return <tr key={fee.id} className="hover:bg-slate-50/70"><td className="px-4 py-3"><p className="text-sm font-medium text-slate-900">{fee.studentName}</p><p className="font-mono text-xs text-slate-500">{fee.studentId}</p></td><td className="px-4 py-3"><p className="text-sm text-slate-900">{fee.title}</p><p className="text-xs text-slate-500">{fee.course}</p></td><td className="px-4 py-3 text-sm text-slate-700">{formatDate(fee.dueDate)}</td><td className="px-4 py-3 text-sm font-medium text-slate-900">{formatCurrency(fee.totalAmount)}</td><td className="px-4 py-3"><p className="text-sm font-medium text-emerald-700">{formatCurrency(fee.paidAmount)}</p><p className="text-xs text-slate-500">{formatCurrency(remaining)} due</p></td><td className="px-4 py-3"><StatusBadge label={fee.status} variant={feeVariant(fee.status)} /></td><td className="px-4 py-3"><div className="flex items-center gap-1"><button type="button" onClick={() => setDetailsTarget(fee)} aria-label="View fee details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Eye className="h-4 w-4" /></button>{canManage && fee.status !== 'Paid' && <button id={`fee-pay-${fee.id}`} type="button" onClick={() => openPayment(fee)} aria-label="Record payment" className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"><CreditCard className="h-4 w-4" /></button>}</div></td></tr>; })}</tbody></table></div><Pagination currentPage={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} /></>}
      </div>

      <Modal isOpen={feeOpen} onClose={() => !submitting && setFeeOpen(false)} title="Add Fee Record" subtitle="Create a pending fee obligation for one student." maxWidth="max-w-lg" testId="fee-form-modal"><form id="fee-form" onSubmit={createFee} noValidate className="space-y-4"><SelectInput id="fee-student" label="Student" value={feeForm.studentId} onChange={(event) => setFeeValue('studentId', event.target.value)} options={students.map((student) => ({ value: student.studentId, label: `${student.fullName} (${student.studentId})` }))} required error={feeErrors.studentId} /><TextInput id="fee-title" label="Fee Description" value={feeForm.title} onChange={(event) => setFeeValue('title', event.target.value)} placeholder="Semester tuition fee" required error={feeErrors.title} /><TextInput id="fee-total-amount" label="Total Amount" type="number" min="1" value={feeForm.totalAmount} onChange={(event) => setFeeValue('totalAmount', event.target.value)} placeholder="50000" required error={feeErrors.totalAmount} /><TextInput id="fee-due-date" label="Due Date" type="date" value={feeForm.dueDate} onChange={(event) => setFeeValue('dueDate', event.target.value)} required error={feeErrors.dueDate} /><div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setFeeOpen(false)} disabled={submitting} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button id="fee-save-btn" type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{submitting ? 'Saving...' : 'Create Fee Record'}</button></div></form></Modal>

      <Modal isOpen={Boolean(paymentTarget)} onClose={() => !submitting && setPaymentTarget(null)} title="Record Simulated Payment" subtitle={`Remaining balance: ${formatCurrency(Math.max(0, Number(paymentTarget?.totalAmount) - Number(paymentTarget?.paidAmount)))}`} maxWidth="max-w-lg" testId="payment-form-modal"><form id="payment-form" onSubmit={recordPayment} noValidate className="space-y-4"><TextInput id="payment-amount" label="Payment Amount" type="number" min="1" value={paymentForm.amount} onChange={(event) => setPaymentValue('amount', event.target.value)} required error={paymentErrors.amount} /><SelectInput id="payment-method" label="Payment Method" value={paymentForm.method} onChange={(event) => setPaymentValue('method', event.target.value)} options={PAYMENT_METHODS} required error={paymentErrors.method} /><TextInput id="payment-note" label="Reference Note (Optional)" value={paymentForm.note} onChange={(event) => setPaymentValue('note', event.target.value)} placeholder="Receipt or counter reference" /><div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setPaymentTarget(null)} disabled={submitting} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button id="fee-payment-submit" type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{submitting ? 'Recording...' : 'Record Payment'}</button></div></form></Modal>

      <Modal isOpen={Boolean(detailsTarget)} onClose={() => setDetailsTarget(null)} title="Fee Record Details" subtitle="Payment history and balance" maxWidth="max-w-2xl" testId="fee-details-modal"><div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Student</p><p className="mt-1 text-sm font-medium text-slate-900">{detailsTarget?.studentName} ({detailsTarget?.studentId})</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p><div className="mt-1"><StatusBadge label={detailsTarget?.status || 'Pending'} variant={feeVariant(detailsTarget?.status)} /></div></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Fee</p><p className="mt-1 text-sm font-medium text-slate-900">{detailsTarget?.title}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Due Date</p><p className="mt-1 text-sm font-medium text-slate-900">{formatDate(detailsTarget?.dueDate)}</p></div></div><div className="mt-6 border-t border-slate-100 pt-5"><h3 className="text-sm font-semibold text-slate-900">Payment History</h3>{detailsTarget?.payments?.length ? <div className="mt-3 space-y-2">{detailsTarget.payments.map((payment) => <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm"><span className="font-medium text-slate-900">{formatCurrency(payment.amount)} · {payment.method}</span><span className="text-xs text-slate-500">{payment.reference} · {formatDate(payment.paidAt)}</span></div>)}</div> : <p className="mt-2 text-sm text-slate-500">No payments recorded yet.</p>}</div></Modal>
    </section>
  );
}
