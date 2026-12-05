import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading records...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-14 text-slate-500"
      role="status"
      data-testid="loading-indicator"
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <p className="mt-2.5 text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'No records found', description = '', action = null }) {
  return (
    <div
      className="flex flex-col items-center justify-center px-6 py-14 text-center"
      data-testid="empty-state"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong while loading data.', onRetry = null }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center"
      role="alert"
      data-testid="error-state"
    >
      <AlertCircle className="h-8 w-8 text-rose-600" />
      <h3 className="mt-2.5 text-sm font-semibold text-rose-900">Unable to load data</h3>
      <p className="mt-1 max-w-md text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-rose-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

const BADGE_STYLES = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  info: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

export function StatusBadge({ label, variant = 'neutral' }) {
  const style = BADGE_STYLES[variant] || BADGE_STYLES.neutral;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}
