// Remembers the last recommended service on this device only (no account, nothing sent anywhere).
const KEY = "uc_last_service";
export type Last = { name: string };
export const getLast = (): Last | null => { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; } };
export const setLast = (name: string) => { try { localStorage.setItem(KEY, JSON.stringify({ name })); } catch {} };
export const clearLast = () => { try { localStorage.removeItem(KEY); } catch {} };
