// All date maths happens in code. Language models are unreliable at counting days.
const DAY = 86400000;

const MONTHS = [
  ['januar', 'jänner', 'january', 'janvier', 'gennaio', 'jan'],
  ['februar', 'february', 'février', 'febbraio', 'feb'],
  ['märz', 'march', 'mars', 'marzo', 'mär'],
  ['april', 'avril', 'aprile', 'apr'],
  ['mai', 'may', 'maggio'],
  ['juni', 'june', 'juin', 'giugno', 'jun'],
  ['juli', 'july', 'juillet', 'luglio', 'jul'],
  ['august', 'août', 'agosto', 'aug'],
  ['september', 'septembre', 'settembre', 'sept', 'sep'],
  ['oktober', 'october', 'octobre', 'ottobre', 'okt', 'oct'],
  ['november', 'novembre', 'nov'],
  ['dezember', 'december', 'décembre', 'dicembre', 'dez', 'dec'],
];

/** Today's date in Switzerland as YYYY-MM-DD. */
export const todayInZurich = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' }).format(now);

export function isIsoDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? '')) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export const addDays = (iso, n) =>
  new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);

export const daysBetween = (from, to) =>
  Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / DAY);

/** Does this exact date really stand in the quoted sentence? "2027-01-31" matches
 *  "31.01.2027", "31.1.27" and "31. Januar 2027", but never "13. Januar 2027". */
export function dateStandsIn(iso, text) {
  if (!isIsoDate(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const t = String(text ?? '').toLowerCase().normalize('NFC');
  const year = `(?:${y}|${String(y).slice(2)})`;
  const numeric = new RegExp(`(?<!\\d)0?${d}\\s?[./]\\s?0?${m}\\s?[./]\\s?${year}(?!\\d)`);
  const word = new RegExp(`(?<!\\d)0?${d}(?:\\.|er)?\\s*(?:${MONTHS[m - 1].join('|')})\\.?\\s*${y}(?!\\d)`);
  return numeric.test(t) || word.test(t) || t.includes(iso);
}

/** Calendar file with a reminder three days before. */
export function buildIcs({ date, title, description, reminderDays = 3 }) {
  const compact = (s) => s.replaceAll('-', '');
  const esc = (s) => String(s ?? '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SwissAssist//EN', 'BEGIN:VEVENT',
    `UID:${compact(date)}-${Math.random().toString(36).slice(2)}@swissassist`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${compact(date)}`, `DTEND;VALUE=DATE:${compact(addDays(date, 1))}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(description)}`,
    'BEGIN:VALARM', `TRIGGER:-P${reminderDays}D`, 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
