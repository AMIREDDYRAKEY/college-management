import { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Modal } from '../components/common/Modal';
import { TextInput } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as authService from '../services/authService';
import { validateEmail, validateLoginForm } from '../utils/validators';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetFeedback, setResetFeedback] = useState('');

  const [hasDemoAccounts, setHasDemoAccounts] = useState(() =>
    authService.hasConfiguredDemoAccounts()
  );
  const [setupEmail, setSetupEmail] = useState('admin@campuscore.edu');
  const [setupPass, setSetupPass] = useState('');

  useEffect(() => {
    if (location.state?.authRequired) {
      setAuthError('Please sign in to access the requested page.');
    }
  }, [location.state]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const errors = validateLoginForm({ identifier, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const session = await login({ identifier, password, rememberMe });
      showToast(`Welcome back, ${session.user.name}`, 'success');
      const target = location.state?.from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetFeedback('');
    const err = validateEmail(resetEmail, 'Email');
    setResetError(err);
    if (err) return;

    const result = await authService.requestPasswordReset(resetEmail.trim());
    setResetFeedback(result.message);
    showToast('Password reset instructions processed.', 'info');
  };

  const handleLocalSandboxInit = (e) => {
    e.preventDefault();
    if (!setupEmail.trim() || setupPass.length < 6) return;
    authService.initializeLocalSandboxUser({
      email: setupEmail.trim(),
      password: setupPass,
      role: 'Admin',
    });
    setHasDemoAccounts(true);
    setIdentifier(setupEmail.trim());
    setPassword(setupPass);
    showToast('Local demo account initialized. Click Sign In to continue.', 'info');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            CampusCore CMS
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to the College Administration Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {authError && (
            <div
              id="login-error"
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <TextInput
              id="login-identifier"
              name="identifier"
              label="Email or Username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors((p) => ({ ...p, identifier: '' }));
              }}
              placeholder="admin@campuscore.edu or admin"
              required
              autoComplete="username"
              error={fieldErrors.identifier}
            />

            <TextInput
              id="login-password"
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              error={fieldErrors.password}
              rightElement={
                <button
                  type="button"
                  id="toggle-password-visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  id="remember-me"
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                id="forgot-password-link"
                onClick={() => {
                  setResetEmail('');
                  setResetError('');
                  setResetFeedback('');
                  setForgotOpen(true);
                }}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              id="login-submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {!hasDemoAccounts && import.meta.env.VITE_DATA_MODE !== 'api' && (
            <form
              onSubmit={handleLocalSandboxInit}
              className="mt-6 space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                <ShieldCheck className="h-4 w-4" />
                Local Sandbox Initialization (No .env.local detected)
              </div>
              <p className="text-xs text-amber-800">
                Create a temporary local admin password in your browser to test Phase 1 locally.
              </p>
              <div className="grid gap-2">
                <input
                  type="email"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs"
                  placeholder="Admin email"
                  required
                />
                <input
                  type="password"
                  value={setupPass}
                  onChange={(e) => setSetupPass(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs"
                  placeholder="Set local password (min 6 chars)"
                  minLength={6}
                  required
                />
                <button
                  type="submit"
                  className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800"
                >
                  Initialize Local Account
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-slate-400">
          Environment: {import.meta.env.VITE_DATA_MODE === 'api' ? 'Connected REST API' : 'Local Demo Store (Phase 1)'}
        </p>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        subtitle="Enter your registered email address to receive reset instructions."
        testId="forgot-password-modal"
      >
        <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
          <TextInput
            id="reset-email-input"
            label="Registered Email"
            type="email"
            value={resetEmail}
            onChange={(e) => {
              setResetEmail(e.target.value);
              setResetError('');
            }}
            placeholder="user@campuscore.edu"
            required
            error={resetError}
          />
          {resetFeedback && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {resetFeedback}
            </div>
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="submit"
              id="reset-password-submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
