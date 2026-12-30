'use client';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { LANGS, dirOf, formatDate, htmlLang } from '@/lib/i18n';
import { LEGAL, LEGAL_DATE } from '@/lib/legal';
import { OPERATOR } from '@/lib/operator';

function Contact({ missing }) {
  if (!OPERATOR.name) return <strong className="missing">{missing}</strong>;
  return <>{OPERATOR.name}<br />{OPERATOR.address}<br />{OPERATOR.email && <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>}</>;
}

export default function Info({ t, lang, history, onKeep, onDeleteAll }) {
  const [doc, setDoc] = useState('');
  const shown = LEGAL[doc] ? doc : LEGAL[lang] ? lang : 'en';
  const legal = LEGAL[shown];
  return (
    <div className="info">
      <h1>{t.info}</h1>
      {t.autoNote && <p className="note">{t.autoNote}</p>}
      <ul className="facts">
        {[t.facts[0], t.facts[1], t.consent[0], t.facts[2], t.facts[3], t.privacyText, t.consent[2], t.facts[4], t.limits].map((f) => <li key={f}>{f}</li>)}
      </ul>

      <div className="device">
        <label className="switch">
          <input type="checkbox" checked={history.on} onChange={(e) => onKeep(e.target.checked)} />
          <span className="track" aria-hidden="true" />
          {t.historyKeep}
        </label>
        <button type="button" className="secondary danger" onClick={onDeleteAll}><Trash2 size={18} aria-hidden="true" />{t.deleteAll}</button>
      </div>

      <section className="legal-text">
        <h2>{t.fullText}</h2>
        <p className="pick-lang">
          {Object.keys(LEGAL).map((l) => <button key={l} type="button" aria-pressed={shown === l} onClick={() => setDoc(l)}>{LANGS[l]}</button>)}
        </p>
        <div lang={htmlLang(shown)} dir={dirOf(shown)}>
          {legal.sections.map(([title, paragraphs]) => (
            <div key={title} className="clause">
              <h3>{title}</h3>
              {paragraphs.map((p) => <p key={p}>{p === '{operator}' ? <Contact missing={legal.missing} /> : p.replace('{hosting}', OPERATOR.hosting)}</p>)}
            </div>
          ))}
          <p className="small">{formatDate(shown, LEGAL_DATE)}. {legal.binding}</p>
        </div>
      </section>
    </div>
  );
}
