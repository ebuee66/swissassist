// Everything the app remembers. It stays in this browser and is never sent anywhere.
// Kept: the explanations. Not kept: photos, PDFs and the text of the letter.
import { daysBetween } from './dates.js';

const HISTORY = 'swissassist.history';
const CONSENT = 'swissassist.consent';
const CONSENT_VERSION = '1'; // raise this when the privacy text changes, then people are asked again
const MAX = 20;

// Private windows and full storage throw errors. The app must work without.
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not remembered, not a problem */ }
}

export function loadHistory() {
  const h = read(HISTORY, {});
  return { on: h.on !== false, items: Array.isArray(h.items) ? h.items : [] };
}
export function saveHistory(h) { write(HISTORY, h); return h; }

/** Adds a letter, or replaces it when the same one was explained again. */
export function withLetter(h, id, date, result) {
  if (!h.on) return h;
  return { ...h, items: [{ id, date, result }, ...h.items.filter((x) => x.id !== id)].slice(0, MAX) };
}

/** An old letter is still right about its dates, but not about "days left". */
export const refreshDays = (result, today) => ({
  ...result,
  deadlines: result.deadlines.map((d) => ({ ...d, daysLeft: d.date ? daysBetween(today, d.date) : null })),
});

export const hasConsent = () => read(CONSENT, '') === CONSENT_VERSION;
export const saveConsent = () => write(CONSENT, CONSENT_VERSION);
