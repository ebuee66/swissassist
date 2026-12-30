'use client';
import { useImperativeHandle, useState } from 'react';
import { LoaderCircle, Scale, Search, TriangleAlert } from 'lucide-react';
import { legalHelpFor, resolveAuthorities } from '@/lib/authorities';
import CantonSelect from './CantonSelect';
import Listen from './Listen';
import Office from './Office';

function Answer({ t, a, id }) {
  const legal = legalHelpFor(a.canton);
  return (
    <article className="answer">
      <h2>{a.question}</h2>
      {a.refer && (
        <div className="legal">
          <h3><Scale size={20} aria-hidden="true" />{t.legal}</h3>
          <p>{t.legalBody}</p>
          <Office t={t} office={legal} extra={legal.free ? t.legalFree : ''} />
        </div>
      )}
      {a.grounded ? (
        <>
          <p className="prose">
            {a.parts.map((p, i) => (
              <span key={i}>
                {p.text}
                {p.refs.map((n) => (
                  <button
                    key={n} type="button" className="ref" aria-label={`${t.sources} ${n}`}
                    onClick={() => { const el = document.getElementById(`${id}-${n}`); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.querySelector('a').focus({ preventScroll: true }); }}
                  >{n}</button>
                ))}
                {p.unsourced && <em className="unsourced">{t.noSource}</em>}
              </span>
            ))}
          </p>
          <Listen t={t} lang={a.lang} text={a.parts.map((p) => p.text).join('')} />
          <h3>{t.sources}</h3>
          <ol className="sources">
            {a.sources.map((s, i) => (
              <li key={s.url} id={`${id}-${i + 1}`}>
                <span className="num">{i + 1}</span>
                <a href={s.url} target="_blank" rel="noopener noreferrer"><bdi>{s.title}</bdi><span className="host" dir="ltr">{new URL(s.url).hostname}</span></a>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <p>{t.notFound}</p>
          {resolveAuthorities(a.type, a.canton).map((o) => <Office key={o.id} t={t} office={o} />)}
        </>
      )}
    </article>
  );
}

export default function AskOfficial({ ref, consent, t, lang, canton, setCanton, suggestions, summary, authorityType }) {
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function ask(q) {
    q = q.trim();
    if (busy) return;
    if (q.length < 5) return setError('too_short');
    setError('');
    if (!(await consent())) return setQuestion(q);
    setBusy(q);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, summary, canton, lang }),
      });
      const data = await res.json().catch(() => ({ error: 'failed' }));
      if (data.error) throw new Error(data.error);
      setAnswers((list) => [{ ...data, lang, question: q, canton, type: authorityType }, ...list]);
      setQuestion('');
    } catch (e) {
      setError(t.errors[e.message] ? e.message : 'offline');
      setQuestion(q);
    } finally {
      setBusy('');
    }
  }
  useImperativeHandle(ref, () => ({ ask }));

  return (
    <div className="ask">
      <h1>{t.ask}</h1>
      <p className="lead">{t.askLead}</p>
      <form onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <CantonSelect t={t} canton={canton} setCanton={setCanton} />
        <div className="field">
          <input
            type="text" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500}
            placeholder={t.askPlaceholder} aria-label={t.askPlaceholder} enterKeyHint="search"
          />
          <button type="submit" className="go" disabled={!!busy} aria-label={t.askButton}><Search size={22} aria-hidden="true" /></button>
        </div>
      </form>
      {error && <p role="alert" className="error"><TriangleAlert size={20} aria-hidden="true" />{t.errors[error]}</p>}
      <div aria-live="polite">
        {busy && <div className="searching"><LoaderCircle size={24} aria-hidden="true" /><p><strong>{busy}</strong>{t.searching}</p></div>}
        {answers.map((a, i) => <Answer key={answers.length - i} id={`s${answers.length - i}`} t={t} a={a} />)}
      </div>
      <ul className="chips">
        {suggestions.map((s) => <li key={s}><button type="button" disabled={!!busy} onClick={() => ask(s)}><Search size={18} aria-hidden="true" />{s}</button></li>)}
      </ul>
      <p className="small">{t.limits}</p>
    </div>
  );
}
