'use client';
import { useState } from 'react';
import { Check, Copy, LoaderCircle, Mail, TriangleAlert } from 'lucide-react';
import { legalHelpFor } from '@/lib/authorities';
import { replyKinds } from '@/lib/reply';
import Listen from './Listen';
import Office from './Office';

/** What the model may use. Only text that is already on the screen. */
function letterFacts(r) {
  const date = (iso) => (iso ? `${iso} (${iso.split('-').reverse().join('.')})` : '');
  return [
    `Office: ${r.sender}`, r.letterDate && `Date of the letter: ${date(r.letterDate)}`, `About: ${r.title}`, r.summary,
    ...r.deadlines.map((d) => `Deadline: ${d.what} ${date(d.date) || d.period} "${d.quote}"`),
    ...r.amounts.map((a) => `Amount: ${a.amount} ${a.what} "${a.quote}"`),
    ...r.actions.map((a) => `Asked: ${a.text} "${a.quote}"`),
  ].filter(Boolean).join('\n');
}

export default function Reply({ t, lang, result: r, consent }) {
  const [kind, setKind] = useState('');
  const [wish, setWish] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const kinds = replyKinds(r.authorityType, r.needsLegalHelp);
  const legal = legalHelpFor(r.canton);
  const help = <Office t={t} office={legal} extra={legal.free ? t.legalFree : ''} />;

  if (!kinds.length) return <><p>{t.replyBlocked}</p>{help}</>;

  async function write(e) {
    e.preventDefault();
    if (!kind || busy || !(await consent())) return;
    setBusy(true); setError(''); setDraft(null);
    try {
      const res = await fetch('/api/reply', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind, wish, letter: letterFacts(r), authorityType: r.authorityType, contested: r.needsLegalHelp, lang }),
      });
      const data = await res.json().catch(() => ({ error: 'failed' }));
      if (data.error) throw new Error(data.error);
      setDraft({ ...data, kind });
    } catch (err) {
      setError(t.errors[err.message] ? err.message : 'offline');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }

  return (
    <form className="reply" onSubmit={write}>
      <p>{t.replyLead}</p>
      <div className="kinds" role="radiogroup" aria-label={t.reply}>
        {kinds.map((k) => (
          <label key={k}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} /><span className="dot" aria-hidden="true" />{t.kinds[k]}</label>
        ))}
      </div>
      {kind && (
        <>
          <textarea value={wish} onChange={(e) => setWish(e.target.value)} maxLength={400} rows={2} placeholder={t.replyDetails} aria-label={t.replyDetails} />
          <button type="submit" className="primary wide" disabled={busy}>{busy && <LoaderCircle size={20} className="spin" aria-hidden="true" />}{busy ? t.writing : t.writeReply}</button>
        </>
      )}
      {error && <p role="alert" className="error"><TriangleAlert size={20} aria-hidden="true" />{t.errors[error]}</p>}
      <div aria-live="polite">
        {draft?.status === 'legal' && <div className="legal"><p>{t.replyLegal}</p>{help}</div>}
        {draft?.status === 'ok' && (
          <div className="draft">
            {draft.meaning && <div><h3>{t.replyMeaning}</h3><p>{draft.meaning}</p><Listen t={t} lang={lang} text={draft.meaning} /></div>}
            <div dir="ltr">
              <input type="text" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} aria-label="Betreff" />
              <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={13} aria-label={t.reply} />
            </div>
            {draft.strange.length > 0 && <p className="unsure-note"><TriangleAlert size={17} aria-hidden="true" /><span>{t.replyNumbers} <bdi>{draft.strange.join(', ')}</bdi></span></p>}
            <p className="note">{t.replyCheck}{draft.kind === 'more_time' && ` ${t.replyDeadline}`}</p>
            <div className="contact">
              <button type="button" className="secondary" onClick={copy}>{copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}{copied ? t.copied : t.copy}</button>
              <a className="secondary" href={`mailto:?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`}><Mail size={18} aria-hidden="true" />{t.openMail}</a>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
