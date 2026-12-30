// Reads the uploaded letter and turns it into message blocks.
import { AppError } from './claude.js';
import { redact } from './redact.js';

export const MAX_BYTES = 4 * 1024 * 1024; // Vercel accepts about 4.5 MB per request
const MAX_PAGES = 12;

// Trust the first bytes of a file, not its name.
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e) return 'image/png';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  return null;
}

async function pdfText(bytes) {
  const { extractText, getDocumentProxy } = await import('unpdf');
  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(bytes));
  } catch {
    throw new AppError('bad_file');
  }
  if (pdf.numPages > MAX_PAGES) throw new AppError('too_long');
  const { text } = await extractText(pdf, { mergePages: true });
  return text.trim();
}

/** Returns the blocks for Claude plus the plain text we can check quotes against. */
export async function readLetter({ text, files }) {
  if (!files.length) {
    const clean = redact(text).text.trim();
    if (clean.length < 40) throw new AppError('too_short');
    if (clean.length > 20000) throw new AppError('too_long');
    return { content: [{ type: 'text', text: `<letter>\n${clean}\n</letter>` }], sourceText: clean };
  }
  if (files.length > 5) throw new AppError('too_long');
  if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) throw new AppError('too_large', 413);

  const content = [];
  const texts = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = sniff(bytes);
    if (!type) throw new AppError('bad_file');
    const source = { type: 'base64', media_type: type, data: bytes.toString('base64') };
    if (type === 'application/pdf') {
      texts.push(await pdfText(bytes));
      content.push({ type: 'document', source });
    } else {
      texts.push('');
      content.push({ type: 'image', source });
    }
  }
  // Only compare quotes if every page gave us real text (scans do not).
  const sourceText = texts.every((t) => t.length > 80) ? texts.join('\n') : '';
  return { content, sourceText };
}
