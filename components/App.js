'use client';
import { useEffect, useRef, useState } from 'react';
import { Globe, Landmark, MailOpen, MessageCircleQuestionMark, ShieldCheck } from 'lucide-react';
import { LANGS, dirOf, getStrings, htmlLang } from '@/lib/i18n';
import { loadHistory, refreshDays, saveHistory, withLetter } from '@/lib/device';
import { redact } from '@/lib/redact';
import { sampleLetter, sampleResult } from '@/lib/sample';
import Capture from './Capture';
import Result from './Result';
import AskOfficial from './AskOfficial';
import Consent from './Consent';
import Info from './Info';
import Directory from './Directory';

const TABS = [['letter', MailOpen], ['ask', MessageCircleQuestionMark], ['offices', Landmark]];

function Brand({ label, onClick }) {
  return (
    <button type="button" className="brand" aria-label={`SwissAssist: ${label}`} onClick={onClick}>
      <svg viewBox="0 0 30 22" width="30" height="22" aria-hidden="true">
        <rect width="30" height="22" rx="4" fill="var(--blue)" />
        <rect x="4" y="9" width="14" height="9" rx="2.5" fill="#fff" />
        <rect x="6" y="12.3" width="10" height="2.6" rx="0.6" fill="var(--mark)" />
      </svg>
      SwissAssist
    </button>
  );
}

export default function App({ initialLang, today }) {
  const [lang, setLang] = useState(initialLang);
  // One of: letter, result, ask, offices, info. Mirrored in the address bar, so the
  // phone's back button moves between screens instead of leaving the app.
  const [screen, setScreen] = useState('letter');
  const [reading, setReading] = useState(false);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [letterCount, setLetterCount] = useState(0);
  const [homeCount, setHomeCount] = useState(0); // a new number = a fresh start screen
  const [error, setError] = useState('');
  const [canton, setCanton] = useState('CH');
  const [history, setHistory] = useState({ on: true, items: [] }); // filled from the device after loading
  const letterId = useRef('');
  const consentBox = useRef(null);
  const ask = useRef(null);
  const main = useRef(null);
  const t = getStrings(lang);

  // The letter tab shows the result while there is one.
  const shown = screen === 'result' && !result ? 'letter' : screen;
  const tab = shown === 'result' ? 'letter' : shown;
  const consent = () => consentBox.current.ask();

  const current = useRef('letter'); // always fresh, also after a long request
  function go(next) {
    if (next === current.current) return window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState(null, '', `#${next}`);
    current.current = next;
    setScreen(next);
  }
  const openTab = (name) => go(name === 'letter' && result && shown !== 'letter' ? 'result' : name);

  useEffect(() => {
    const fromUrl = () => {
      const name = window.location.hash.slice(1);
      current.current = ['result', 'ask', 'offices', 'info'].includes(name) ? name : 'letter';
      setScreen(current.current);
    };
    fromUrl();
    window.addEventListener('popstate', fromUrl);
    return () => window.removeEventListener('popstate', fromUrl);
  }, []);

  useEffect(() => {
    const h = loadHistory();
    setHistory({ ...h, items: h.items.map((x) => ({ ...x, result: refreshDays(x.result, today) })) });
  }, [today]);
  const keep = (h) => setHistory(saveHistory(h));

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [shown, letterCount]);

  function changeLang(next) {
    setLang(next);
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = htmlLang(next);
    document.documentElement.dir = dirOf(next);
    if (result?.sample) setResult(sampleResult(next, today));
  }

  function show(next) {
    setResult(next);
    setLetterCount((n) => n + 1);
    if (next.canton !== 'CH') setCanton(next.canton);
    go('result');
  }

  async function explain() {
    setError('');
    if (!files.length && text.trim().length < 40) return setError('too_short');
    if (!(await consent())) return;
    if (current.current !== 'letter') go('letter');
    setReading(true);
    const form = new FormData();
    form.set('lang', lang);
    if (files.length) files.forEach((f) => form.append('files', f.file, f.file.name || 'page.jpg'));
    else form.set('text', redact(text).text); // masked here, before it leaves the device
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({ error: res.status === 413 ? 'too_large' : 'failed' }));
      if (data.error) throw new Error(data.error);
      if (!letterId.current) letterId.current = crypto.randomUUID?.() ?? String(Date.now());
      if (data.kind !== 'unreadable') setHistory((h) => saveHistory(withLetter(h, letterId.current, today, data)));
      show(data);
    } catch (e) {
      setError(t.errors[e.message] ? e.message : 'offline');
    } finally {
      setReading(false);
    }
  }

  function openLetter(id) {
    setText(''); setFiles([]); setError('');
    letterId.current = id;
    show(history.items.find((x) => x.id === id).result);
  }

  function deleteAll() {
    keep({ ...history, items: [] });
    try { localStorage.removeItem('swissassist.consent'); } catch { /* nothing stored */ }
    document.cookie = 'lang=; path=/; max-age=0';
    consentBox.current.forget();
    if (!result?.sample) setResult(null);
  }

  function trySample() {
    letterId.current = '';
    setError('');
    setFiles([]);
    setText(sampleLetter(today));
    show(sampleResult(lang, today));
  }

  function reset() {
    letterId.current = '';
    setResult(null); setText(''); setFiles([]); setError('');
    setHomeCount((n) => n + 1);
    go('letter');
  }

  function askAbout(question) {
    go('ask');
    ask.current.ask(question);
  }

  return (
    <div className="app">
      <header className="top">
        <Brand label={t.home} onClick={reset} />
        <button type="button" className="info-link" aria-current={shown === 'info' ? 'page' : undefined} onClick={() => go('info')}>
          <ShieldCheck size={20} aria-hidden="true" /><span>{t.info}</span>
        </button>
        <label className="lang">
          <Globe size={18} aria-hidden="true" />
          <span className="sr">{t.language}</span>
          <select value={lang} onChange={(e) => changeLang(e.target.value)}>
            {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </header>

      <nav className="tabs">
        {TABS.map(([name, Icon], i) => (
          <button
            key={name} type="button" aria-current={tab === name ? 'page' : undefined}
            onClick={() => openTab(name)}
          >
            <span className="tab-icon"><Icon size={23} strokeWidth={2} aria-hidden="true" /></span>
            {t.nav[i]}
          </button>
        ))}
      </nav>

      <main ref={main} tabIndex={-1}>
        {/* Screens stay mounted: answers and typed text survive a tab change. */}
        <div className="screen" hidden={shown !== 'letter'}>
          <Capture
            key={homeCount} t={t} reading={reading} error={error && t.errors[error]}
            text={text} setText={setText} files={files} setFiles={setFiles} setError={setError}
            onExplain={explain} onSample={trySample} onInfo={() => go('info')}
            lang={lang} history={history.items} onOpen={openLetter}
            onRemove={(id) => keep({ ...history, items: history.items.filter((x) => x.id !== id) })}
          />
        </div>
        <div className="screen" hidden={shown !== 'result'}>
          {result && (
            <Result
              key={letterCount} t={t} lang={lang} result={result} letter={files.length ? '' : text}
              onNew={reset} onRedo={files.length || text ? explain : null} onAsk={askAbout} consent={consent}
            />
          )}
        </div>
        <div className="screen" hidden={shown !== 'ask'}>
          <AskOfficial
            ref={ask} consent={consent} t={t} lang={lang} canton={canton} setCanton={setCanton}
            suggestions={result?.questions.length ? result.questions : t.starters}
            summary={result?.sample ? '' : result?.summary ?? ''} authorityType={result?.authorityType ?? 'other'}
          />
        </div>
        <div className="screen" hidden={shown !== 'offices'}>
          <Directory t={t} lang={lang} canton={canton} setCanton={setCanton} />
        </div>
        <div className="screen" hidden={shown !== 'info'}>
          <Info t={t} lang={lang} history={history} onKeep={(on) => keep({ on, items: on ? history.items : [] })} onDeleteAll={deleteAll} />
        </div>
      </main>
      <Consent ref={consentBox} t={t} onInfo={() => go('info')} />
    </div>
  );
}
