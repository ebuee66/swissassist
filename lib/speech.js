// Reading aloud with the voices of the device. No server of ours, no cost.
export function chooseVoice(voices, tags) {
  const norm = (s) => s.toLowerCase().replace('_', '-');
  const fits = tags.flatMap((tag) => voices.filter((v) => norm(v.lang) === norm(tag) || norm(v.lang).startsWith(`${norm(tag)}-`)));
  // Some voices run on the browser maker's servers. Use one on the device if there is one.
  return fits.find((v) => v.localService) ?? fits[0] ?? null;
}

/** The list is often empty until the browser has looked for its voices. */
export function loadVoices() {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve([]);
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((done) => {
    const finish = () => done(synth.getVoices());
    synth.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 1200);
  });
}

/** Short pieces: some browsers stop in the middle of a long text. */
export const sentences = (text) => text.match(/[^.!?؟።\n]+[.!?؟።]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];

export function speak(text, voice, onEnd) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const list = sentences(text);
  list.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95;
    if (i === list.length - 1) u.onend = onEnd;
    u.onerror = onEnd;
    synth.speak(u);
  });
}
