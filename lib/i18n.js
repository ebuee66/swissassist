// Languages. Each one is a file in lib/lang with every word on the screen.
// Month names live there too: many phones do not know Pashto or Tigrinya dates.
import ar from './lang/ar.js';
import de from './lang/de.js';
import en from './lang/en.js';
import es from './lang/es.js';
import prs from './lang/prs.js';
import ps from './lang/ps.js';
import pt from './lang/pt.js';
import ru from './lang/ru.js';
import sq from './lang/sq.js';
import ti from './lang/ti.js';
import tr from './lang/tr.js';
import uk from './lang/uk.js';

const ALL = { de, en, tr, uk, ru, sq, pt, es, ar, prs, ps, ti };

export const LANGS = Object.fromEntries(Object.entries(ALL).map(([k, l]) => [k, l.name]));
export const pickLang = (v) => (Object.hasOwn(ALL, v ?? '') ? v : 'en');
export const dirOf = (lang) => (ALL[lang].rtl ? 'rtl' : 'ltr');
export const htmlLang = (lang) => ALL[lang].html;
export const speechTags = (lang) => ALL[lang].speech;
export const sampleTexts = (lang) => ALL[lang].sample;

export const getStrings = (lang) => ({ ...ALL[lang].t, types: ALL[lang].types, errors: ALL[lang].errors });

/** "noch 32 Tage", "32 gün kaldı" ... or how long it is overdue. */
export function daysLabel(lang, days) {
  const l = ALL[lang];
  if (days === 0) return l.today;
  return days > 0 ? l.left(days) : l.over(-days);
}

function parts(lang, iso, set) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, d, month: ALL[lang][set].split(' ')[m - 1] };
}

export function formatDate(lang, iso) {
  const { y, d, month } = parts(lang, iso, 'months');
  return ALL[lang].date ? ALL[lang].date(d, month, y) : `${d} ${month} ${y}`;
}

/** Day and short month for the calendar tile. */
export function dateParts(lang, iso) {
  const { d, month } = parts(lang, iso, 'short');
  return { day: String(d), month };
}

/** For searching: ignores case, accents and the Turkish dotted i. */
export const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i').replaceAll('ß', 'ss');
