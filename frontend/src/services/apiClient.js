import { getSavedSession } from './authService';

const FALLBACK_API_URL = 'http://localhost:5000/api';

export function isApiMode() {
  return import.meta.env.VITE_DATA_MODE === 'api';
}

function getBaseUrl() {
  return (import.meta.env.VITE_API_BASE_URL || FALLBACK_API_URL).replace(/\/$/, '');
}

/**
 * Small fetch wrapper shared by the API-mode services. Local mode deliberately
 * remains available so the UI can be demonstrated without a MongoDB instance.
 */
export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const session = getSavedSession();
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.errors;
    throw error;
  }

  return payload?.data ?? payload;
}

export function listFromApi(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}
