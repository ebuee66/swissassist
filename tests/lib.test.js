import test from 'node:test';
import assert from 'node:assert/strict';
import { redact } from '../lib/redact.js';
import { addDays, buildIcs, dateStandsIn, daysBetween, isIsoDate, todayInZurich } from '../lib/dates.js';
import { amountStandsIn, buildResult, quoteStandsIn } from '../lib/verify.js';
import { AUTHORITIES, CANTONS, LEGAL_HELP, TYPES, resolveAuthorities } from '../lib/authorities.js';
import { isOfficialUrl, officialDomains } from '../lib/official.js';
import { REFER, buildAnswer } from '../lib/answer.js';
import { LANGS, dateParts, daysLabel, dirOf, formatDate, getStrings, htmlLang, speechTags } from '../lib/i18n.js';
import { LEGAL } from '../lib/legal.js';
import { checkReply, replyKinds } from '../lib/reply.js';
import { loadHistory, refreshDays, withLetter } from '../lib/device.js';
import { chooseVoice, sentences } from '../lib/speech.js';
import { sampleLetter, sampleResult } from '../lib/sample.js';
import { allow } from '../lib/ratelimit.js';

const today = '2026-12-30';
const letter = "Bitte bezahlen Sie CHF 1'234.50 bis am 31.01.2027. Gegen diese Verfügung kann innert 30 Tagen seit Zustellung Ein-\nsprache erhoben werden.";
const base = { kind: 'official_letter', title: 't', sender: 's', letter_date: '', authority_type: 'tax', canton: 'AG', summary: 'x', actions: [], deadlines: [], amounts: [], consequences: [], terms: [], unclear: [], can_be_contested: false, german_phrase: '', questions: [] };
const build = (extra, sourceText = letter) => buildResult({ ...base, ...extra }, { sourceText, today, lang: 'en' });

test('personal numbers are masked, dates and amounts are not', () => {
  const { text, count } = redact("AHV 756.1234.5678.97, IBAN CH93 0076 2011 6238 5295 7, a.b@ag.ch, Tel. 062 835 18 60 / +41 79 123 45 67. Frist 31.01.2027, CHF 1'234.50, Ref 2025/118");
  assert.equal(count, 5);
  assert.doesNotMatch(text, /756|CH93|@|835|123 45/);
  assert.match(text, /31\.01\.2027, CHF 1'234\.50, Ref 2025\/118/);
});

test('a date must really stand in the quote', () => {
  for (const s of ['bis 31.01.2027', 'bis 31.1.27', 'bis zum 31. Januar 2027', "jusqu'au 31 janvier 2027", 'entro il 31 gennaio 2027']) assert.ok(dateStandsIn('2027-01-31', s), s);
  for (const s of ['bis 13. Januar 2027', 'innert 30 Tagen', 'bis 31.01.2026', '131.01.2027', '']) assert.ok(!dateStandsIn('2027-01-31', s), s);
  assert.ok(isIsoDate('2028-02-29') && !isIsoDate('2027-02-29') && !isIsoDate('soon'));
});

test('days are counted by code, also across the clock change', () => {
  assert.equal(daysBetween('2027-03-27', '2027-03-29'), 2);
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(todayInZurich(new Date('2026-12-30T23:30:00Z')), '2026-12-31');
});

test('quotes survive line breaks and hyphens, invented ones do not', () => {
  assert.ok(quoteStandsIn('innert 30 Tagen seit Zustellung Einsprache', letter));
  assert.ok(!quoteStandsIn('innert 10 Tagen seit Zustellung', letter));
  assert.ok(!quoteStandsIn('', letter));
  assert.ok(amountStandsIn('CHF 1234.50', "CHF 1'234.50") && !amountStandsIn('CHF 1334.50', "CHF 1'234.50"));
});

test('an invented or calculated deadline is marked, a real one is confirmed', () => {
  const r = build({ deadlines: [
    { what: 'appeal', date: '2027-01-29', period: '', quote: 'innert 30 Tagen seit Zustellung' },
    { what: 'pay', date: '2027-01-31', period: '', quote: 'bis am 31.01.2027' },
    { what: 'appeal', date: '', period: '30 days', quote: 'innert 30 Tagen seit Zustellung' },
  ] });
  assert.deepEqual(r.deadlines.map((d) => [d.date, d.status, d.daysLeft]), [
    ['2027-01-29', 'unsure', 30], ['2027-01-31', 'confirmed', 32], ['', 'confirmed', null]]);
});

test('photos are never called confirmed', () => {
  const r = build({ amounts: [{ amount: 'CHF 50', what: '', quote: 'CHF 50.00' }, { amount: 'CHF 90', what: '', quote: 'CHF 50.00' }] }, '');
  assert.deepEqual(r.amounts.map((a) => a.status), ['photo', 'unsure']);
  assert.ok(r.fromPhoto);
});

test('bad model output cannot break the page', () => {
  const r = buildResult({ kind: 'hack', authority_type: 'nsa', canton: 'XX', deadlines: 'no', actions: [{}] }, { today, lang: 'en' });
  assert.equal(r.kind, 'other'); assert.equal(r.authorityType, 'other'); assert.equal(r.canton, 'CH');
  assert.deepEqual([r.deadlines, r.actions], [[], []]);
});

test('letters that can be contested point to legal help', () => {
  assert.ok(build({ can_be_contested: true }).needsLegalHelp);
  assert.ok(build({ authority_type: 'debt_enforcement' }).needsLegalHelp);
  assert.ok(!build({}).needsLegalHelp);
});

test('every type in every canton leads to at least one real contact', () => {
  for (const type of [...TYPES, 'nonsense']) for (const c of [...Object.keys(CANTONS), 'CH', 'unknown']) {
    const list = resolveAuthorities(type, c);
    assert.ok(list.length && list.every((a) => a?.url.startsWith('https://')), `${type} ${c}`);
  }
  assert.equal(resolveAuthorities('migration', 'AG')[0].phone, '062 835 18 60');
  assert.ok(!resolveAuthorities('migration', 'ZH').some((a) => a.canton === 'AG'));
  assert.equal(Object.keys(CANTONS).length, 26);
  assert.equal(new Set(AUTHORITIES.map((a) => a.id)).size, AUTHORITIES.length);
  assert.ok(LEGAL_HELP.AG && LEGAL_HELP.CH);
});

test('look-alike domains are not official', () => {
  for (const u of ['https://www.ag.ch/de', 'https://www.sem.admin.ch/x', 'https://www.sva-aargau.ch/pv']) assert.ok(isOfficialUrl(u, 'AG'), u);
  for (const u of ['https://ag.ch.evil.com', 'https://notadmin.ch', 'https://www.zh.ch', 'javascript:alert(1)', 'x']) assert.ok(!isOfficialUrl(u, 'AG'), u);
  assert.ok(!officialDomains('CH').includes('ag.ch'));
});

const cite = (url) => ({ type: 'web_search_result_location', url, title: 'T', cited_text: 'c' });
const searched = { type: 'web_search_tool_result', content: [] };

test('answers need an official source', () => {
  const ok = buildAnswer([{ type: 'text', text: 'Let me search.' }, searched,
    { type: 'text', text: 'Within ' }, { type: 'text', text: '**10 days**', citations: [cite('https://www.ch.ch/a'), cite('https://blog.example/x')] },
    { type: 'text', text: ' and it costs 40 francs.' }], 'AG');
  assert.ok(ok.grounded);
  assert.equal(ok.parts.map((p) => p.text).join(''), 'Within 10 days and it costs 40 francs.');
  assert.deepEqual(ok.sources.map((s) => s.url), ['https://www.ch.ch/a']);
  assert.deepEqual(ok.parts.map((p) => p.unsourced), [false, false, true]);

  const blog = buildAnswer([searched, { type: 'text', text: 'Trust me, 10 days', citations: [cite('https://blog.example/x')] }], 'AG');
  assert.ok(!blog.grounded && blog.parts.length === 0);
  assert.ok(!buildAnswer([{ type: 'text', text: 'From memory: 10 days' }], 'AG').grounded);
  assert.ok(buildAnswer([searched, { type: 'text', text: `${REFER} no` }], 'AG').refer);
});

test('every text exists in all twelve languages', () => {
  const langs = Object.keys(LANGS);
  assert.equal(langs.length, 12);
  const en = getStrings('en');
  const shape = (v) => (Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).sort().join() : typeof v);
  for (const l of langs) {
    const s = getStrings(l);
    for (const k of Object.keys(en)) {
      assert.equal(shape(s[k]), shape(en[k]), `${l}.${k}`);
      if (k !== 'autoNote') assert.ok(JSON.stringify(s[k]).length > 2, `${l}.${k} is empty`);
    }
    assert.deepEqual(Object.keys(s).filter((k) => !(k in en)), []);
    for (const n of [-40, -2, -1, 0, 1, 2, 5, 32]) assert.ok(daysLabel(l, n), `${l} ${n}`);
    for (let m = 1; m <= 12; m++) {
      const iso = `2027-${String(m).padStart(2, '0')}-09`;
      assert.match(formatDate(l, iso), /^9\D+2027$/);
      assert.ok(dateParts(l, iso).month, `${l} month ${m}`);
    }
    assert.ok(htmlLang(l) && speechTags(l).length);
    if (!['de', 'en', 'tr'].includes(l)) assert.ok(s.autoNote, `${l} must say that it is an automatic translation`);
  }
  assert.doesNotMatch(JSON.stringify(getStrings('de')) + JSON.stringify(LEGAL.de), /ß/);
  assert.deepEqual(langs.filter((l) => dirOf(l) === 'rtl'), ['ar', 'prs', 'ps']);
});

test('the legal text has the same clauses in each language', () => {
  for (const l of ['en', 'tr']) assert.deepEqual(LEGAL[l].sections.map(([, p]) => p.length), LEGAL.de.sections.map(([, p]) => p.length));
  for (const l of Object.values(LEGAL)) for (const token of ['{operator}', '{hosting}', 'Anthropic', 'edoeb.admin.ch']) assert.ok(JSON.stringify(l).includes(token), token);
});

test('reply letters: no objections, no invented numbers', () => {
  const known = 'Deadline: 2027-01-23 (23.01.2027) CHF 1\'234.50 2025';
  const good = { status: 'ok', subject: 'Fristerstreckung Steuererklärung 2025', body: 'Guten Tag, die Frist ist der 23. Januar 2027. Betrag CHF 1234.50. [Name]', meaning: 'm' };
  assert.deepEqual(checkReply(good, known).strange, []);
  assert.deepEqual(checkReply({ ...good, body: 'Bitte bis am 28. Februar 2027. Ref. 4711' }, known).strange, ['28', '4711']);
  for (const body of ['Hiermit erhebe ich Einsprache.', 'Ich mache Rechtsvorschlag.', 'Je fais recours.', '']) assert.equal(checkReply({ ...good, body }, known).status, 'legal');
  assert.equal(checkReply({ ...good, status: 'legal' }, known).status, 'legal');
  assert.equal(checkReply(null, known).status, 'legal');
  assert.deepEqual(replyKinds('debt_enforcement', false), []);
  assert.deepEqual(replyKinds('court', true), []);
  assert.ok(!replyKinds('tax', true).includes('more_time') && replyKinds('tax', false).includes('more_time'));
});

test('history: newest first, no doubles, can be switched off', () => {
  let h = { on: true, items: [] };
  for (let i = 0; i < 25; i++) h = withLetter(h, `id${i}`, today, { n: i });
  assert.equal(h.items.length, 20);
  assert.equal(withLetter(h, 'id24', today, { n: 'new' }).items.filter((x) => x.id === 'id24').length, 1);
  assert.equal(withLetter({ on: false, items: [] }, 'a', today, {}).items.length, 0);
  assert.equal(refreshDays({ deadlines: [{ date: '2027-01-31', daysLeft: 99 }, { date: '', daysLeft: null }] }, '2027-01-30').deadlines[0].daysLeft, 1);
  assert.deepEqual(loadHistory(), { on: true, items: [] }); // no browser storage here
});

test('voices: on the device first, right language only', () => {
  const v = (lang, localService) => ({ lang, localService });
  assert.equal(chooseVoice([v('tr-TR', false), v('tr_TR', true)], ['tr']).localService, true);
  assert.equal(chooseVoice([v('fa-IR', true)], speechTags('prs')).lang, 'fa-IR');
  assert.equal(chooseVoice([v('tr-TR', true)], ['ti']), null);
  assert.equal(sentences('Bir. İki! Üç\nDört؟ ሓደ። ክልተ').length, 6);
});

test('the sample passes its own checks in every language', () => {
  for (const l of Object.keys(LANGS)) {
    const r = sampleResult(l, today);
    for (const x of [...r.deadlines, ...r.actions, ...r.amounts, ...r.consequences]) assert.equal(x.status, 'confirmed', x.quote);
  }
  assert.ok(sampleLetter(today).includes('erfundener Brief'));
});

test('calendar file and rate limit', () => {
  const ics = buildIcs({ date: '2027-01-31', title: 'Pay, now; ok', description: 'a\nb' });
  assert.match(ics, /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201/);
  assert.match(ics, /SUMMARY:Pay\\, now\\; ok/);
  process.env.LIMIT_PER_HOUR = '2';
  assert.deepEqual([allow('a', 1e12), allow('a', 1e12), allow('a', 1e12), allow('b', 1e12), allow('a', 1e12 + 3.7e6)], [true, true, false, true, true]);
});
