'use client';
import { useRef, useState } from 'react';
import { Camera, ClipboardPaste, FileText, FileUp, Plus, TriangleAlert, X } from 'lucide-react';
import { shrink } from '@/lib/shrink';
import History from './History';

const MAX_FILES = 5;
// Widths of the lines on the little letter. 0 = empty line, 'm' = the marked one.
const LINES = [38, 26, 0, 58, 0, 96, 90, 'm', 72, 0, 94, 60];

function Letter({ reading }) {
  let n = 0;
  return (
    <span className={`paper${reading ? ' reading' : ''}`} aria-hidden="true">
      {LINES.map((w, i) => (w === 0 ? <b key={i} /> : (
        <i key={i} className={w === 'm' ? 'marked' : ''} style={{ width: `${w === 'm' ? 82 : w}%`, '--n': n++ }} />
      )))}
    </span>
  );
}

export default function Capture({ t, reading, error, text, setText, files, setFiles, setError, onExplain, onSample, onInfo, lang, history, onOpen, onRemove }) {
  const camera = useRef(null);
  const picker = useRef(null);
  const [over, setOver] = useState(false);
  const [typing, setTyping] = useState(false);

  async function add(list) {
    setError('');
    const chosen = [...list];
    if (!chosen.length) return;
    if (files.length + chosen.length > MAX_FILES) return setError('too_long');
    try {
      const ready = await Promise.all(chosen.map(shrink));
      const all = [...files, ...ready];
      if (all.reduce((n, f) => n + f.file.size, 0) > 4 * 1024 * 1024) return setError('too_large');
      setFiles(all);
      setTyping(false);
    } catch {
      setError('bad_file');
    }
  }

  function remove(i) {
    if (files[i].preview) URL.revokeObjectURL(files[i].preview);
    setFiles(files.filter((_, n) => n !== i));
  }

  // On a phone the big button opens the camera. With a mouse it opens the file dialog.
  const openMain = () => (window.matchMedia('(pointer: coarse)').matches ? camera : picker).current.click();
  const onFiles = (e) => { add(e.target.files); e.target.value = ''; };

  const mode = reading ? 'reading' : files.length ? 'files' : typing ? 'typing' : 'start';

  return (
    <form
      className={`capture ${mode}${over ? ' over' : ''}`} aria-busy={reading}
      onSubmit={(e) => { e.preventDefault(); onExplain(); }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!reading) add(e.dataTransfer.files); }}
    >
      <input ref={camera} type="file" className="sr" tabIndex={-1} aria-hidden="true" accept="image/*" capture="environment" onChange={onFiles} />
      <input ref={picker} type="file" className="sr" tabIndex={-1} aria-hidden="true" multiple accept="image/jpeg,image/png,image/webp,application/pdf" onChange={onFiles} />

      <div className="intro">
        <h1>{t.headline}</h1>
        <p className="lead">{t.lead}</p>
      </div>

      <div className="work">
        {mode === 'start' && (
          <button type="button" className="finder" onClick={openMain}>
            <span className="frame"><Letter /></span>
            <span className="shoot">
              <span className="on-phone"><Camera size={24} aria-hidden="true" />{t.takePhoto}</span>
              <span className="on-desk"><FileUp size={24} aria-hidden="true" />{t.dropFile}</span>
            </span>
          </button>
        )}

        {mode === 'reading' && (
          <div className="finder">
            <span className="frame"><Letter reading /></span>
            <p role="status">{t.reading}</p>
          </div>
        )}

        {mode === 'files' && (
          <ul className="pages">
            {files.map((f, i) => (
              <li key={f.id}>
                {f.preview ? <img src={f.preview} alt={`${t.page} ${i + 1}`} /> : <span className="pdf"><FileText size={30} aria-hidden="true" /><bdi>{f.file.name}</bdi></span>}
                <button type="button" className="round" aria-label={`${t.remove}: ${t.page} ${i + 1}`} onClick={() => remove(i)}><X size={18} aria-hidden="true" /></button>
              </li>
            ))}
            {files.length < MAX_FILES && (
              <li><button type="button" className="add" onClick={openMain}><Plus size={24} aria-hidden="true" />{t.addPage}</button></li>
            )}
          </ul>
        )}

        {mode === 'typing' && (
          <label className="paste">
            <span className="sr">{t.letterText}</span>
            <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={t.pasteHere} maxLength={20000} />
          </label>
        )}

        {error && !reading && <p role="alert" className="error"><TriangleAlert size={20} aria-hidden="true" />{error}</p>}

        {(mode === 'files' || mode === 'typing') && (
          <>
            <button type="submit" className="primary wide">{t.explain}</button>
            <button type="button" className="quiet wide" onClick={() => { setFiles([]); setTyping(false); setError(''); }}>{t.back}</button>
          </>
        )}

        {mode === 'start' && (
          <>
            <div className="ways">
              <button type="button" className="on-phone" onClick={() => picker.current.click()}><FileText size={22} aria-hidden="true" />{t.chooseFile}</button>
              <button type="button" onClick={() => { setError(''); setTyping(true); }}><ClipboardPaste size={22} aria-hidden="true" />{t.pasteText}</button>
            </div>
            <button type="button" className="quiet wide" onClick={onSample}>{t.sample}</button>
          </>
        )}
        <p className="small">{mode === 'typing' ? t.privacyText : t.privacyPhoto}</p>
        <p className="small">{t.limits} <button type="button" className="textlink" onClick={onInfo}>{t.info}</button></p>
        {mode === 'start' && <History t={t} lang={lang} items={history} onOpen={onOpen} onRemove={onRemove} />}
      </div>
    </form>
  );
}
