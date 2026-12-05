import { delay } from './localStore';

const SESSION_KEY = 'campuscore_auth_session';
const LOCAL_DEMO_USERS_KEY = 'campuscore_local_demo_users';

function getConfiguredAccounts() {
  const env = import.meta.env;
  const accounts = [];

  if (env.VITE_DEMO_ADMIN_EMAIL && env.VITE_DEMO_ADMIN_PASSWORD) {
    accounts.push({
      id: 'usr-admin',
      name: 'System Administrator',
      username: env.VITE_DEMO_ADMIN_USERNAME || 'admin',
      email: env.VITE_DEMO_ADMIN_EMAIL,
      password: env.VITE_DEMO_ADMIN_PASSWORD,
      role: 'Admin',
    });
  }
  if (env.VITE_DEMO_FACULTY_EMAIL && env.VITE_DEMO_FACULTY_PASSWORD) {
    accounts.push({
      id: 'usr-faculty',
      name: 'Dr. Arvind Narayanan',
      username: env.VITE_DEMO_FACULTY_USERNAME || 'faculty',
      email: env.VITE_DEMO_FACULTY_EMAIL,
      password: env.VITE_DEMO_FACULTY_PASSWORD,
      role: 'Faculty',
    });
  }
  if (env.VITE_DEMO_STUDENT_EMAIL && env.VITE_DEMO_STUDENT_PASSWORD) {
    accounts.push({
      id: 'usr-student',
      name: 'Aarav Sharma',
      username: env.VITE_DEMO_STUDENT_USERNAME || 'student',
      email: env.VITE_DEMO_STUDENT_EMAIL,
      password: env.VITE_DEMO_STUDENT_PASSWORD,
      role: 'Student',
      studentId: 'STU2026001',
    });
  }

  try {
    const localExtra = localStorage.getItem(LOCAL_DEMO_USERS_KEY);
    if (localExtra) {
      const parsed = JSON.parse(localExtra);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (!accounts.some((a) => a.email.toLowerCase() === item.email.toLowerCase())) {
            accounts.push(item);
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  return accounts;
}

export function hasConfiguredDemoAccounts() {
  return getConfiguredAccounts().length > 0;
}

export function initializeLocalSandboxUser({ email, password, role = 'Admin' }) {
  const username = email.split('@')[0];
  const user = {
    id: `usr-local-${Date.now()}`,
    name: role === 'Admin' ? 'System Administrator' : `${role} Demo User`,
    username,
    email,
    password,
    role,
  };
  localStorage.setItem(LOCAL_DEMO_USERS_KEY, JSON.stringify([user]));
  return user;
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function login({ identifier, password, rememberMe = false }) {
  await delay(120);
  const mode = import.meta.env.VITE_DATA_MODE || 'local';
  const trimmed = String(identifier || '').trim().toLowerCase();

  if (mode === 'api') {
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    const res = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: trimmed, password }),
    });
    const responseData = await res.json();
    if (!res.ok) throw new Error(responseData.message || 'Invalid credentials');
    const data = responseData.data || responseData;
    if (!data.token || !data.user) throw new Error('The API returned an incomplete login session.');
    const session = { token: data.token, user: data.user, rememberMe };
    persistSession(session, rememberMe);
    return session;
  }

  const accounts = getConfiguredAccounts();
  if (accounts.length === 0) {
    throw new Error(
      'No local demo credentials configured. Set VITE_DEMO_* in .env.local or use Local Setup below.'
    );
  }

  const matched = accounts.find(
    (acc) =>
      acc.email.toLowerCase() === trimmed || acc.username.toLowerCase() === trimmed
  );

  if (!matched) {
    throw new Error('No account found for the entered email or username.');
  }
  if (matched.password !== password) {
    throw new Error('Incorrect password. Please try again.');
  }

  const safeUser = {
    id: matched.id,
    name: matched.name,
    username: matched.username,
    email: matched.email,
    role: matched.role,
    studentId: matched.studentId || null,
  };

  const session = {
    token: `local-demo-token-${matched.role.toLowerCase()}-${Date.now()}`,
    user: safeUser,
    rememberMe,
  };
  persistSession(session, rememberMe);
  return session;
}

function persistSession(session, rememberMe) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  const serialized = JSON.stringify(session);
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, serialized);
  } else {
    sessionStorage.setItem(SESSION_KEY, serialized);
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export async function requestPasswordReset(email) {
  if (import.meta.env.VITE_DATA_MODE === 'api') {
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    const response = await fetch(`${apiBase}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || 'Unable to process the password reset request.');
    return { message: payload.message || 'Password reset instructions have been queued.' };
  }
  await delay(120);
  return {
    message: `If an account exists for ${email}, a password reset link has been queued (simulated in local mode).`,
  };
}
