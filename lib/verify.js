// The second pair of eyes. The model must quote the letter for every claim;
// this code checks the quotes and throws nothing away silently: what cannot be
// confirmed is marked, so the UI can tell the reader to look for themselves.
import { TYPES, isCanton } from './authorities.js';
import { dateStandsIn, daysBetween, isIsoDate } from './dates.js';

// Compare letters and digits only: line breaks, hyphenation and spacing differ.
const squash = (s) => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function quoteStandsIn(quote, source) {
  const q = squash(quote);
  return q.length >= 4 && squash(source).includes(q);
}

/** "CHF 1'234.50" and "Fr. 1234.50" are the same amount. */
export function amountStandsIn(amount, text) {
  const clean = (s) => String(s ?? '').replace(/(?<=\d)['’\u2009\u00a0 ](?=\d{3})/g, '');
  const numbers = clean(amount).match(/\d+(?:[.,]\d+)?/g) ?? [];
  const inText = (clean(text).match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => parseFloat(n.replace(',', '.')));
  return numbers.length > 0 && numbers.every((n) => inText.includes(parseFloat(n.replace(',', '.'))));
}

/** 'confirmed' = found word for word, 'photo' = no text to compare with, 'unsure' = not found. */
function check(quote, source) {
  if (!source) return quote ? 'photo' : 'unsure';
  return quoteStandsIn(quote, source) ? 'confirmed' : 'unsure';
}

const text = (v, max = 900) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v, max = 8) => (Array.isArray(v) ? v.slice(0, max) : []);

export function buildResult(raw, { sourceText = '', today, lang }) {
  const deadlines = list(raw.deadlines).map((d) => {
    const quote = text(d.quote);
    let status = check(quote, sourceText);
    const date = isIsoDate(d.date) ? d.date : '';
    // A date the quote does not contain was calculated or misread by the model.
    if (date && !dateStandsIn(date, quote)) status = 'unsure';
    return {
      date, quote, status, what: text(d.what), period: text(d.period, 160),
      daysLeft: date ? daysBetween(today, date) : null,
    };
  }).filter((d) => d.date || d.period);
  // Real dates first, soonest on top.
  deadlines.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

  const amounts = list(raw.amounts).map((a) => {
    const quote = text(a.quote);
    const amount = text(a.amount, 60);
    const status = amountStandsIn(amount, quote) ? check(quote, sourceText) : 'unsure';
    return { amount, quote, status, what: text(a.what) };
  }).filter((a) => a.amount);

  const quoted = (v) => list(v).map((x) => {
    const quote = text(x.quote);
    return { text: text(x.text), quote, status: check(quote, sourceText) };
  }).filter((x) => x.text);

  const authorityType = TYPES.includes(raw.authority_type) ? raw.authority_type : 'other';
  return {
    lang,
    kind: ['official_letter', 'other', 'unreadable'].includes(raw.kind) ? raw.kind : 'other',
    fromPhoto: !sourceText,
    title: text(raw.title, 160),
    sender: text(raw.sender, 160),
    letterDate: isIsoDate(raw.letter_date) ? raw.letter_date : '',
    authorityType,
    canton: isCanton(raw.canton) ? raw.canton : 'CH',
    summary: text(raw.summary),
    actions: quoted(raw.actions),
    deadlines,
    amounts,
    consequences: quoted(raw.consequences),
    terms: list(raw.terms, 6).map((x) => ({ term: text(x.term, 80), meaning: text(x.meaning, 300) })).filter((x) => x.term),
    unclear: list(raw.unclear, 4).map((x) => text(x, 300)).filter(Boolean),
    phrase: text(raw.german_phrase, 500),
    questions: list(raw.questions, 3).map((x) => text(x, 160)).filter(Boolean),
    // Letters where a wrong step can cost a right: always point to legal help.
    needsLegalHelp: Boolean(raw.can_be_contested) || ['debt_enforcement', 'court'].includes(authorityType),
  };
}
