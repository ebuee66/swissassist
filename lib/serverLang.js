import { cookies, headers } from 'next/headers';
import { LANGS } from './i18n.js';

const BROWSER = { fa: 'prs' }; // Persian browsers get Dari

/** The saved choice first, then the browser's language. No flash of the wrong one. */
export async function serverLang() {
  const saved = (await cookies()).get('lang')?.value;
  if (saved && Object.hasOwn(LANGS, saved)) return saved;
  const wanted = ((await headers()).get('accept-language') ?? '').split(',').map((p) => p.trim().slice(0, 2).toLowerCase());
  return wanted.map((l) => BROWSER[l] ?? l).find((l) => Object.hasOwn(LANGS, l)) ?? 'en';
}
