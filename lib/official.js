// "Official" is decided here, by a fixed list. Not by the model.
import { CANTONS } from './authorities.js';

const FEDERAL = ['admin.ch', 'ch.ch', 'arbeit.swiss', 'ahv-iv.ch', 'serafe.ch'];

/** Domains the search may use. Only the user's own canton is added, so rules of
 *  another canton cannot slip into the answer. */
export function officialDomains(canton) {
  const list = [...FEDERAL];
  if (Object.hasOwn(CANTONS, canton)) list.push(CANTONS[canton][1]);
  if (canton === 'AG') list.push('sva-aargau.ch');
  return list;
}

export function isOfficialUrl(url, canton) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    return officialDomains(canton).some((d) => u.hostname === d || u.hostname.endsWith('.' + d));
  } catch {
    return false;
  }
}
