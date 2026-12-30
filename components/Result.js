'use client';
import { useState } from 'react';
import { CalendarPlus, Check, ChevronDown, Copy, Plus, Scale, Search, TriangleAlert } from 'lucide-react';
import { dateParts, daysLabel, formatDate } from '@/lib/i18n';
import { buildIcs } from '@/lib/dates';
import { legalHelpFor, resolveAuthorities } from '@/lib/authorities';
import { TYPE_ICONS } from './icons';
import Listen from './Listen';
import Office from './Office';
import Reply from './Reply';

function Quote({ t, item }) {
  return (
    <>
      {item.quote && (
        <blockquote dir="ltr" className={item.status}>
          <span className="sr">{t.original}: </span><span className="q">{item.quote}</span>
        </blockquote>
      )}
      {item.status === 'unsure' && <p className="unsure-note"><TriangleAlert size={17} aria-hidden="true" />{t.unsure}</p>}
    </>
  );
}

function saveIcs(d, sender) {
  const ics = buildIcs({ date: d.date, title: d.what, description: `${sender}\n${d.quote}` });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `swissassist-${d.date}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** The one date that matters most, big. Never big when it could not be confirmed. */
function MainDate({ t, lang, d, sender }) {
  const { day, month } = dateParts(lang, d.date);
  return (
    <div className={`due${d.daysLeft < 0 ? ' late' : ''}`}>
      <div className="leaf" aria-hidden="true"><span>{month}</span><strong>{day}</strong></div>
      <div className="due-text">
        <p className="left">{daysLabel(lang, d.daysLeft)}</p>
        <p>{formatDate(lang, d.date)}</p>
      </div>
      <div className="due-more">
        <p>{d.what}</p>
        <Quote t={t} item={d} />
        {d.daysLeft >= 0 && (
          <button type="button" onClick={() => saveIcs(d, sender)}><CalendarPlus size={20} aria-hidden="true" />{t.addCalendar}</button>
        )}
      </div>
    </div>
  );
}

function Task({ t, item }) {
  const [done, setDone] = useState(false);
  return (
    <li className={done ? 'done' : ''}>
      <label>
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        <span className="box" aria-hidden="true"><Check size={18} strokeWidth={3} /></span>
        <span className="task-text">{item.text}</span>
      </label>
      <Quote t={t} item={item} />
    </li>
  );
}

function Fold({ title, hint, warn, open, children }) {
  return (
    <details open={open}>
      <summary>
        <span className="fold-title">{title}</span>
        {warn && <TriangleAlert size={19} className="warn" aria-hidden="true" />}
        {hint && <span className="fold-hint"><bdi>{hint}</bdi></span>}
        <ChevronDown size={20} className="chev" aria-hidden="true" />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

export default function Result({ t, lang, result: r, letter, onNew, onRedo, onAsk, consent }) {
  const [copied, setCopied] = useState(false);
  const offices = resolveAuthorities(r.authorityType, r.canton);
  const legal = legalHelpFor(r.canton);
  const Icon = TYPE_ICONS[r.authorityType];
  const unsure = (list) => list.some((x) => x.status === 'unsure');
  const main = r.deadlines.find((d) => d.date && d.status !== 'unsure' && d.daysLeft >= 0) ?? r.deadlines.find((d) => d.date && d.status !== 'unsure');
  const others = r.deadlines.filter((d) => d !== main);
  const anyConfirmed = [...r.deadlines, ...r.actions, ...r.amounts, ...r.consequences].some((x) => x.status === 'confirmed');

  // What is read aloud: the parts that matter, in the order of the screen.
  const spoken = [
    r.title, main && `${daysLabel(r.lang, main.daysLeft)}, ${formatDate(r.lang, main.date)}. ${main.what}`, r.summary,
    ...r.actions.map((a) => a.text), ...r.consequences.map((a) => a.text),
  ].filter(Boolean).map((s) => s.replace(/[.\s]+$/, '')).join('. ');

  async function copy() {
    try { await navigator.clipboard.writeText(r.phrase); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }

  if (r.kind === 'unreadable') {
    return (
      <div className="unreadable">
        <TriangleAlert size={36} aria-hidden="true" />
        <h1>{t.unreadable}</h1>
        <button type="button" className="primary" onClick={onNew}>{t.newLetter}</button>
      </div>
    );
  }

  return (
    <div className="result">
      <div className="head">
        <span className="type-icon"><Icon size={24} aria-hidden="true" /></span>
        <p className="sender"><bdi>{r.sender || t.types[r.authorityType]}</bdi>{r.letterDate && <span>{formatDate(lang, r.letterDate)}</span>}</p>
        <button type="button" className="new" onClick={onNew}><Plus size={20} aria-hidden="true" /><span>{t.newLetter}</span></button>
      </div>

      <div className="col">
        <h1>{r.title}</h1>
        {r.sample && <p className="note">{t.sampleNote}</p>}
        {r.kind === 'other' && <p className="note">{t.notLetter}</p>}
        {r.fromPhoto && <p className="note">{t.photoNote}</p>}
        {r.lang !== lang && onRedo && <button type="button" className="secondary" onClick={onRedo}>{t.redo}</button>}

        <section aria-label={t.deadlines}>
          {main && <MainDate t={t} lang={lang} d={main} sender={r.sender} />}
          {r.deadlines.length === 0 && <p className="note">{t.noDeadline}</p>}
          {others.length > 0 && (
            <div className="others">
              <h2>{main ? t.moreDates : t.deadlines}</h2>
              <ul>
                {others.map((d, i) => (
                  <li key={i}>
                    <p><strong>{d.date ? formatDate(lang, d.date) : d.period}</strong>{d.date && d.status !== 'unsure' && ` (${daysLabel(lang, d.daysLeft)})`}</p>
                    <p>{d.what}</p>
                    <Quote t={t} item={d} />
                    {!d.date && <p className="small">{t.periodNote}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <p className="lead">{r.summary}</p>
        <Listen t={t} lang={r.lang} text={spoken} />

        <section>
          <h2>{t.actions}</h2>
          {r.actions.length === 0 ? <p>{t.noAction}</p> : <ul className="tasks">{r.actions.map((a, i) => <Task key={i} t={t} item={a} />)}</ul>}
        </section>
      </div>

      <div className="side">
        {r.needsLegalHelp && (
          <section className="legal">
            <h2><Scale size={22} aria-hidden="true" />{t.legal}</h2>
            <p>{t.legalBody}</p>
            <Office t={t} office={legal} extra={legal.free ? t.legalFree : ''} />
          </section>
        )}
        <section className="ask-here">
          <h2>{t.office}</h2>
          {offices.map((o) => <Office key={o.id} t={t} office={o} />)}
          <p className="small">{offices.some((o) => o.local) && `${t.officeLocal} `}{t.officeLetter}</p>
        </section>
      </div>

      <div className="col folds">
        <Fold title={t.reply}><Reply t={t} lang={lang} result={r} consent={consent} /></Fold>
        {r.consequences.length > 0 && (
          <Fold title={t.consequences} warn={unsure(r.consequences)} open>
            <ul className="items">{r.consequences.map((a, i) => <li key={i}><p>{a.text}</p><Quote t={t} item={a} /></li>)}</ul>
          </Fold>
        )}
        {r.amounts.length > 0 && (
          <Fold title={t.amounts} hint={r.amounts.length === 1 && !unsure(r.amounts) ? r.amounts[0].amount : ''} warn={unsure(r.amounts)}>
            <ul className="items">{r.amounts.map((a, i) => <li key={i}><p><strong dir="ltr">{a.amount}</strong> {a.what}</p><Quote t={t} item={a} /></li>)}</ul>
          </Fold>
        )}
        {r.unclear.length > 0 && (
          <Fold title={t.unclear}><ul className="items">{r.unclear.map((u, i) => <li key={i}><p>{u}</p></li>)}</ul></Fold>
        )}
        {r.phrase && (
          <Fold title={t.phrase}>
            <p className="letter-voice" dir="ltr">{r.phrase}</p>
            <button type="button" className="secondary" onClick={copy}>{copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}{copied ? t.copied : t.copy}</button>
          </Fold>
        )}
        {r.terms.length > 0 && (
          <Fold title={t.terms}>
            <dl>{r.terms.map((x) => <div key={x.term}><dt><bdi>{x.term}</bdi></dt><dd>{x.meaning}</dd></div>)}</dl>
          </Fold>
        )}
        {letter && !r.fromPhoto && <Fold title={t.letterText}><p className="letter-voice full" dir="ltr">{letter}</p></Fold>}
        {anyConfirmed && !r.fromPhoto && <p className="small legend">{t.legend}</p>}

        {r.questions.length > 0 && (
          <section className="next">
            <h2>{t.next}</h2>
            <ul className="chips">{r.questions.map((q) => <li key={q}><button type="button" onClick={() => onAsk(q)}><Search size={18} aria-hidden="true" />{q}</button></li>)}</ul>
          </section>
        )}
        <button type="button" className="secondary wide again" onClick={onNew}><Plus size={20} aria-hidden="true" />{t.newLetter}</button>
        <p className="small">{t.limits}</p>
      </div>
    </div>
  );
}
