import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-900',
    icon: <Info className="h-5 w-5 text-indigo-600" />,
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
      data-testid="toast-container"
    >
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info;
        return (
          <div
            key={toast.id}
            role="status"
            data-testid={`toast-${toast.type}`}
            className={`flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${cfg.container}`}
          >
            <div className="shrink-0 pt-0.5">{cfg.icon}</div>
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
