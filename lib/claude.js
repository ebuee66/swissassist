// Server only. The API key never reaches the browser.
import Anthropic from '@anthropic-ai/sdk';
import { analyzePrompt, analyzeSchema, askPrompt, replyPrompt, replySchema } from './prompts.js';
import { officialDomains } from './official.js';
import { buildAnswer } from './answer.js';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-6';

export class AppError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status; }
}

function client() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AppError('missing_key', 503);
  return new Anthropic({ maxRetries: 2, timeout: 55000 });
}

async function send(params) {
  try {
    return await client().messages.create({ model: MODEL, max_tokens: 8000, ...params });
  } catch (e) {
    if (e instanceof AppError) throw e;
    console.error('Claude API error', e?.status, e?.message);
    if (e?.status === 401 || e?.status === 403) throw new AppError('missing_key', 503);
    if (e?.status === 429 || e?.status >= 500) throw new AppError('busy', 503);
    throw new AppError('failed', 502);
  }
}

/** One request that must come back as JSON in the given shape. */
async function sendForJson({ system, content, schema }) {
  const res = await send({
    system, messages: [{ role: 'user', content }],
    output_config: { format: { type: 'json_schema', schema } },
  });
  if (res.stop_reason === 'refusal') throw new AppError('refused', 422);
  if (res.stop_reason === 'max_tokens') throw new AppError('too_long', 422);
  try {
    return JSON.parse(res.content.findLast((b) => b.type === 'text').text);
  } catch {
    throw new AppError('failed', 502);
  }
}

/** `content` = the letter as message blocks (text, images or a PDF). */
export const analyzeLetter = ({ content, lang, today }) => sendForJson({
  system: analyzePrompt(lang, today), schema: analyzeSchema,
  content: [...content, { type: 'text', text: 'Explain this letter.' }],
});

export const draftReply = ({ kind, letter, wish, lang, today }) => sendForJson({
  system: replyPrompt(lang, today, kind), schema: replySchema,
  content: `<letter>\n${letter}\n</letter>\n<wish>${wish}</wish>`,
});

/** Retrieval: Claude searches official domains only, then answers with citations. */
export async function askOfficial({ question, summary, canton, lang, today }) {
  const messages = [{
    role: 'user',
    content: `${summary ? `<letter_summary>${summary}</letter_summary>\n` : ''}<question>${question}</question>`,
  }];
  const content = [];
  for (let turn = 0; turn < 3; turn++) {
    const res = await send({
      system: askPrompt(lang, today, canton),
      messages,
      tools: [{
        type: 'web_search_20250305', name: 'web_search', max_uses: 3,
        allowed_domains: officialDomains(canton),
      }],
    });
    content.push(...res.content);
    if (res.stop_reason === 'refusal') throw new AppError('refused', 422);
    if (res.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: res.content });
  }
  return buildAnswer(content, canton);
}
