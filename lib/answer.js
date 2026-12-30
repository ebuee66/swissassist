// Turns the raw search answer into numbered, checked sources.
import { isOfficialUrl } from './official.js';

export const REFER = '[[REFER]]';

/** `content` = all content blocks of the answer, in order. */
export function buildAnswer(content, canton) {
  // Text before the last search is only "let me look that up". Drop it.
  const lastSearch = content.findLastIndex((b) => b.type === 'web_search_tool_result');
  const failed = content.some((b) => b.type === 'web_search_tool_result' && !Array.isArray(b.content));
  const blocks = lastSearch < 0 ? [] : content.slice(lastSearch + 1).filter((b) => b.type === 'text' && b.text);

  const sources = [];
  let refer = false;
  const parts = blocks.map((b) => {
    if (b.text.includes(REFER)) refer = true;
    const refs = [];
    for (const c of b.citations ?? []) {
      if (c.type !== 'web_search_result_location' || !isOfficialUrl(c.url, canton)) continue;
      let i = sources.findIndex((s) => s.url === c.url);
      if (i < 0) i = sources.push({ url: c.url, title: c.title || new URL(c.url).hostname, quote: c.cited_text ?? '' }) - 1;
      if (!refs.includes(i + 1)) refs.push(i + 1);
    }
    const text = b.text.replaceAll(REFER, '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '');
    // A number without a source is the most dangerous kind of mistake. Mark it.
    return { text, refs, unsourced: refs.length === 0 && /\d/.test(text) };
  });
  if (parts.length) parts[0].text = parts[0].text.trimStart();

  // No official source, no answer.
  const grounded = sources.length > 0;
  return { grounded, refer, failed, parts: grounded ? parts : [], sources };
}
