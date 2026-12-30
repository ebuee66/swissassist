// An invented letter from an invented municipality. It runs without the API, so
// anyone can try the app for free. It goes through the same checks as a real one.
import { addDays } from './dates.js';
import { sampleTexts } from './i18n.js';
import { buildResult } from './verify.js';

const chDate = (iso) => iso.split('-').reverse().join('.');

export function sampleLetter(today) {
  return `BEISPIEL (erfundener Brief)

Gemeinde Musterwil
Abteilung Steuern
Dorfstrasse 1, 0000 Musterwil AG

Frau Erika Beispiel
Testweg 5
0000 Musterwil AG

Musterwil, ${chDate(addDays(today, -6))}

Mahnung: Steuererklärung 2025

Sehr geehrte Frau Beispiel

Ihre Steuererklärung 2025 ist bei uns noch nicht eingegangen. Bitte reichen Sie die Steuererklärung mit allen Beilagen bis am ${chDate(addDays(today, 24))} ein.

Für diese Mahnung wird eine Gebühr von CHF 35.00 erhoben.

Geht die Steuererklärung bis zu diesem Termin nicht ein, wird Ihr Einkommen nach Ermessen geschätzt (amtliche Veranlagung).

Können Sie den Termin nicht einhalten, stellen Sie vor Ablauf ein schriftliches Gesuch um Fristerstreckung.

Freundliche Grüsse
Abteilung Steuern`;
}

export function sampleResult(lang, today) {
  const s = sampleTexts(lang);
  const end = addDays(today, 24);
  const raw = {
    kind: 'official_letter', title: s.title, sender: 'Gemeinde Musterwil, Abteilung Steuern',
    letter_date: addDays(today, -6), authority_type: 'tax', canton: 'AG', summary: s.summary,
    actions: [
      { text: s.a1, quote: 'Bitte reichen Sie die Steuererklärung mit allen Beilagen' },
      { text: s.a2, quote: 'stellen Sie vor Ablauf ein schriftliches Gesuch um Fristerstreckung' },
    ],
    deadlines: [{ what: s.d, date: end, period: '', quote: `mit allen Beilagen bis am ${chDate(end)} ein` }],
    amounts: [{ amount: 'CHF 35.00', what: s.m, quote: 'eine Gebühr von CHF 35.00' }],
    consequences: [{ text: s.c, quote: 'wird Ihr Einkommen nach Ermessen geschätzt (amtliche Veranlagung)' }],
    terms: [
      { term: 'amtliche Veranlagung', meaning: s.t1 }, { term: 'Fristerstreckung', meaning: s.t2 }, { term: 'Beilagen', meaning: s.t3 },
    ],
    unclear: [s.u], can_be_contested: false,
    german_phrase: 'Guten Tag, ich habe Ihre Mahnung zur Steuererklärung 2025 erhalten. Wie kann ich eine Fristerstreckung beantragen, und wie bezahle ich die Gebühr von CHF 35.00? Vielen Dank.',
    questions: s.q,
  };
  return { ...buildResult(raw, { sourceText: sampleLetter(today), today, lang }), sample: true };
}
