// Masks personal numbers BEFORE the text leaves the browser.
// This only works for text. A photo is sent as it is, and the UI says so.
const RULES = [
  [/\b756[.\s]?\d{4}[.\s]?\d{4}[.\s]?\d{2}\b/g, '[AHV-Nr.]'],
  [/\b(?:CH|LI)\d{2}(?:\s?[0-9A-Z]{4}){4}\s?[0-9A-Z]\b/gi, '[IBAN]'],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[E-Mail]'],
  [/(?<![\d.])(?:\+41|0041|0)[\s/]?(?:\(0\))?\s?\d{2}[\s/]\d{3}[\s]?\d{2}[\s]?\d{2}(?!\d)/g, '[Telefon]'],
];

export function redact(text) {
  let count = 0;
  let out = String(text ?? '');
  for (const [pattern, label] of RULES) out = out.replace(pattern, () => { count++; return label; });
  return { text: out, count };
}
