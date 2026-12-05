import {
  INITIAL_ACTIVITIES,
  INITIAL_ATTENDANCE,
  INITIAL_COURSES,
  INITIAL_FACULTY,
  INITIAL_FEES,
  INITIAL_STUDENTS,
} from '../data/seedData';

const STORAGE_KEY = 'campuscore_cms_store_v1';

function createInitialState() {
  return {
    students: INITIAL_STUDENTS,
    faculty: INITIAL_FACULTY,
    courses: INITIAL_COURSES,
    attendance: INITIAL_ATTENDANCE,
    fees: INITIAL_FEES,
    activities: INITIAL_ACTIVITIES,
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialState();
  }
}

export function saveStore(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

export function resetStore() {
  const fresh = createInitialState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

export function pushActivity(store, { action, detail, module }) {
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    detail,
    module,
    timestamp: new Date().toISOString(),
  };
  store.activities = [entry, ...(store.activities || [])].slice(0, 20);
}

export function delay(ms = 60) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
