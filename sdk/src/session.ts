const SESSION_KEY = '_analytics_session_id';
const SESSION_TS_KEY = '_analytics_session_ts';
const DEFAULT_TTL_MS = 30 * 60 * 1000; // 30 minutes

function generateId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `${ts}-${rand}`;
}

export function getOrCreateSessionId(ttlMs = DEFAULT_TTL_MS): string {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    const ts = parseInt(localStorage.getItem(SESSION_TS_KEY) ?? '0', 10);
    const now = Date.now();

    if (stored && now - ts < ttlMs) {
      localStorage.setItem(SESSION_TS_KEY, now.toString());
      return stored;
    }

    const id = generateId();
    localStorage.setItem(SESSION_KEY, id);
    localStorage.setItem(SESSION_TS_KEY, now.toString());
    return id;
  } catch {
    // localStorage unavailable (private mode, etc.) — fall back to in-memory
    return generateId();
  }
}

export function refreshSession(): void {
  try {
    localStorage.setItem(SESSION_TS_KEY, Date.now().toString());
  } catch {
    // ignore
  }
}
