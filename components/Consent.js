'use client';
import { useImperativeHandle, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { hasConsent, saveConsent } from '@/lib/device';

/** Asked once, before anything is sent. `ref.current.ask()` resolves to true or false. */
export default function Consent({ ref, t, onInfo }) {
  const box = useRef(null);
  const answer = useRef(null);
  const agreed = useRef(false); // also works when the browser cannot store anything

  function close(yes) {
    if (yes) { agreed.current = true; saveConsent(); }
    answer.current?.(yes);
    answer.current = null;
    if (box.current.open) box.current.close();
  }
  useImperativeHandle(ref, () => ({
    ask: () => new Promise((done) => {
      if (agreed.current || hasConsent()) return done(true);
      answer.current?.(false);
      answer.current = done;
      box.current.showModal();
    }),
    forget: () => { agreed.current = false; },
  }));

  return (
    <dialog ref={box} className="consent" aria-labelledby="consent-title" onClose={() => close(false)}>
      <span className="type-icon"><ShieldCheck size={26} aria-hidden="true" /></span>
      <h2 id="consent-title">{t.consentTitle}</h2>
      <ul className="facts">{t.consent.map((c) => <li key={c}>{c}</li>)}</ul>
      <button type="button" className="primary wide" onClick={() => close(true)}>{t.agree}</button>
      <button type="button" className="quiet wide" onClick={() => close(false)}>{t.cancel}</button>
      <button type="button" className="textlink" onClick={() => { close(false); onInfo(); }}>{t.info}</button>
    </dialog>
  );
}
