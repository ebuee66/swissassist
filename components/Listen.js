'use client';
import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { chooseVoice, loadVoices, speak } from '@/lib/speech';
import { speechTags } from '@/lib/i18n';

/** Reads `text` aloud. Asks first when the voice would send the text elsewhere. */
export default function Listen({ t, lang, text }) {
  const [state, setState] = useState('idle'); // idle, playing, none, remote
  const [voice, setVoice] = useState(null);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => { window.speechSynthesis?.cancel(); setState('idle'); }, [text]);

  function play(v) {
    setState('playing');
    speak(text, v, () => setState((s) => (s === 'playing' ? 'idle' : s)));
  }
  async function start() {
    const v = chooseVoice(await loadVoices(), speechTags(lang));
    setVoice(v);
    if (!v) return setState('none');
    if (!v.localService) return setState('remote');
    play(v);
  }
  function stop() { window.speechSynthesis.cancel(); setState('idle'); }

  return (
    <div className="listen">
      {state === 'playing'
        ? <button type="button" className="secondary" onClick={stop}><Square size={18} fill="currentColor" aria-hidden="true" />{t.stop}</button>
        : <button type="button" className="secondary" onClick={start}><Volume2 size={20} aria-hidden="true" />{t.listen}</button>}
      {state === 'none' && <p role="status" className="small">{t.noVoice}</p>}
      {state === 'remote' && (
        <div role="status">
          <p className="small">{t.remoteVoice}</p>
          <button type="button" className="quiet" onClick={() => play(voice)}>{t.readAnyway}</button>
        </div>
      )}
    </div>
  );
}
