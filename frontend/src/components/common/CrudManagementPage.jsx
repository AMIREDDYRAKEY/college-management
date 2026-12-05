import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from './ConfirmDialog';
import { Modal } from './Modal';
import { Pagination } from './Pagination';
import { EmptyState, ErrorState, LoadingSpinner } from './StateViews';
import { SelectInput, TextInput } from './FormField';

const PAGE_SIZE = 8;

function normalise(value) {
  return String(value ?? '').toLowerCase();
}

function FieldControl({ field, value, onChange, error }) {
  const common = {
    id: field.testId || `record-${field.name}`,
    name: field.name,
    label: field.label,
    value: value ?? '',
    onChange: (event) => onChange(field.name, event.target.value),
    placeholder: field.placeholder || '',
    required: Boolean(field.required),
    error: error || '',
    disabled: field.disabled,
  };

  if (field.type === 'select') {
    return <SelectInput {...common} options={field.options || []} placeholder={field.placeholder || `Select ${field.label}`} />;
  }

  return <TextInput {...common} type={field.type || 'text'} min={field.min} max={field.max} />;
}

export function CrudManagementPage({
  title,
  description,
  entityName,
  dataTestId,
  service,
  validator,
  initialValues,
  fields,
  columns,
  searchFields,
  manageRoles = ['Admin'],
  formatValue = (value) => value || '—',
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const canManage = manageRoles.includes(user?.role);
  const slug = entityName.toLowerCase().replace(/\s+/g, '-');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRecords(await service.list());
    } catch (err) {
      setError(err.message || `Unable to load ${entityName.toLowerCase()} records.`);
    } finally {
      setLoading(false);
    }
  }, [entityName, service]);

  useEffect(() => {
    loadRecords();
    const refresh = () => loadRecords();
    window.addEventListener('campuscore:data-reset', refresh);
    return () => window.removeEventListener('campuscore:data-reset', refresh);
  }, [loadRecords]);

  const filtered = useMemo(() => {
    const term = normalise(search.trim());
    if (!term) return records;
    return records.filter((record) =>
      searchFields.some((field) => normalise(record[field]).includes(term))
    );
  }, [records, search, searchFields]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedRecords = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const openCreate = () => {
    setValues({ ...initialValues });
    setFieldErrors({});
    setModal({ mode: 'create' });
  };

  const openEdit = (record) => {
    setValues({ ...initialValues, ...record });
    setFieldErrors({});
    setModal({ mode: 'edit', record });
  };

  const closeForm = () => {
    if (submitting) return;
    setModal(null);
    setFieldErrors({});
  };

  const handleFieldChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    const errors = validator(values, records, modal?.record?.id || null);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      if (modal.mode === 'create') {
        await service.create(values);
        showToast(`${entityName} added successfully.`);
      } else {
        await service.update(modal.record.id, values);
        showToast(`${entityName} updated successfully.`);
      }
      setModal(null);
      await loadRecords();
      window.dispatchEvent(new CustomEvent('campuscore:data-change'));
    } catch (err) {
      showToast(err.message || `Unable to save ${entityName.toLowerCase()}.`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await service.remove(deleteTarget.id);
      showToast(`${entityName} deleted successfully.`, 'success');
      setDeleteTarget(null);
      await loadRecords();
      window.dispatchEvent(new CustomEvent('campuscore:data-change'));
    } catch (err) {
      showToast(err.message || `Unable to delete ${entityName.toLowerCase()}.`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5" data-testid={dataTestId}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>
        {canManage && (
          <button
            type="button"
            id={`${slug}-add-btn`}
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add {entityName}
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-4">
          <label className="relative block max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${slug}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder={`Search ${entityName.toLowerCase()}...`}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>

        {loading ? (
          <LoadingSpinner label={`Loading ${entityName.toLowerCase()}...`} />
        ) : error ? (
          <div className="p-5"><ErrorState message={error} onRetry={loadRecords} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={search ? `No ${entityName.toLowerCase()} match your search` : `No ${entityName.toLowerCase()} found`}
            description={canManage ? `Add a ${entityName.toLowerCase()} record to get started.` : 'Try adjusting the search term.'}
            action={canManage && !search ? <button type="button" onClick={openCreate} className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add {entityName}</button> : null}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {columns.map((column) => <th key={column.key} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{column.label}</th>)}
                    <th scope="col" className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {pagedRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/70">
                      {columns.map((column) => <td key={column.key} className="max-w-xs px-4 py-3 text-sm text-slate-700">{column.render ? column.render(record) : formatValue(record[column.key])}</td>)}
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setModal({ mode: 'details', record })} aria-label={`View ${entityName}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><Eye className="h-4 w-4" /></button>
                          {canManage && <button type="button" onClick={() => openEdit(record)} aria-label={`Edit ${entityName}`} className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button>}
                          {canManage && <button type="button" onClick={() => setDeleteTarget(record)} aria-label={`Delete ${entityName}`} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal
        isOpen={Boolean(modal && modal.mode !== 'details')}
        onClose={closeForm}
        title={modal?.mode === 'edit' ? `Edit ${entityName}` : `Add ${entityName}`}
        subtitle={modal?.mode === 'edit' ? `Update ${entityName.toLowerCase()} details and save changes.` : `Enter the new ${entityName.toLowerCase()} details.`}
        maxWidth="max-w-2xl"
        testId={`${entityName.toLowerCase().replace(/\s+/g, '-')}-form-modal`}
      >
        <form id={`${slug}-form`} onSubmit={submitForm} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => <FieldControl key={field.name} field={field} value={values[field.name]} onChange={handleFieldChange} error={fieldErrors[field.name]} />)}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={closeForm} disabled={submitting} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button id={`${slug}-save-btn`} type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{submitting ? 'Saving...' : modal?.mode === 'edit' ? 'Save Changes' : `Add ${entityName}`}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={modal?.mode === 'details'} onClose={() => setModal(null)} title={`${entityName} Details`} subtitle="Read-only record view" maxWidth="max-w-xl" testId={`${entityName.toLowerCase().replace(/\s+/g, '-')}-details-modal`}>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className="border-b border-slate-100 pb-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{field.label}</dt>
              <dd className="mt-1 break-words text-sm font-medium text-slate-900">{formatValue(modal?.record?.[field.name])}</dd>
            </div>
          ))}
        </dl>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !submitting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={submitting}
        title={`Delete ${entityName}?`}
        message={`This will permanently delete ${deleteTarget?.[fields[0]?.name] || 'this record'}. This action cannot be undone.`}
        confirmLabel="Delete Record"
      />
    </section>
  );
}
