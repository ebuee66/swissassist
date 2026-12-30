// npm run check-links: opens every link in the directory and reports broken ones.
import { AUTHORITIES, CANTONS, LEGAL_HELP } from '../lib/authorities.js';

const urls = [
  ...AUTHORITIES.map((a) => a.url), ...Object.values(LEGAL_HELP).map((a) => a.url),
  ...Object.values(CANTONS).map(([, d]) => `https://www.${d}`),
];
let bad = 0;
await Promise.all(urls.map(async (url) => {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 SwissAssist link check' } });
    // 403 and 429 mean "no robots", not "page is gone".
    const ok = res.ok || res.status === 403 || res.status === 429;
    if (!ok) bad++;
    console.log(ok ? 'ok ' : 'BAD', res.status, url);
  } catch (e) {
    bad++;
    console.log('BAD', e.cause?.code ?? e.name, url);
  }
}));
console.log(bad ? `\n${bad} link(s) need a look in lib/authorities.js` : '\nAll links open.');
process.exitCode = bad ? 1 : 0;
