// The directory of real offices. Links and phone numbers live HERE, not in the AI.
// The model may only pick a `type` and a `canton`; code turns that into a contact.
// So the app can never show an invented phone number or a made-up link.
//
// Collected on the date below, mostly from ag.ch and admin.ch.
// Run `npm run check-links` now and then to see whether every link still opens.
export const CHECKED_ON = '2026-12-30';

export const TYPES = [
  'migration', 'tax', 'unemployment', 'social_insurance', 'premium_reduction',
  'social_assistance', 'debt_enforcement', 'rent_conciliation', 'road_traffic',
  'radio_tv_fee', 'health_insurer', 'municipality', 'court', 'other',
];

export const CANTONS = {
  AG: ['Aargau', 'ag.ch'], AI: ['Appenzell Innerrhoden', 'ai.ch'],
  AR: ['Appenzell Ausserrhoden', 'ar.ch'], BE: ['Bern', 'be.ch'],
  BL: ['Basel-Landschaft', 'baselland.ch'], BS: ['Basel-Stadt', 'bs.ch'],
  FR: ['Freiburg', 'fr.ch'], GE: ['Genf', 'ge.ch'], GL: ['Glarus', 'gl.ch'],
  GR: ['Graubünden', 'gr.ch'], JU: ['Jura', 'jura.ch'], LU: ['Luzern', 'lu.ch'],
  NE: ['Neuenburg', 'ne.ch'], NW: ['Nidwalden', 'nw.ch'], OW: ['Obwalden', 'ow.ch'],
  SG: ['St. Gallen', 'sg.ch'], SH: ['Schaffhausen', 'sh.ch'], SO: ['Solothurn', 'so.ch'],
  SZ: ['Schwyz', 'sz.ch'], TG: ['Thurgau', 'tg.ch'], TI: ['Tessin', 'ti.ch'],
  UR: ['Uri', 'ur.ch'], VD: ['Waadt', 'vd.ch'], VS: ['Wallis', 'vs.ch'],
  ZG: ['Zug', 'zg.ch'], ZH: ['Zürich', 'zh.ch'],
};

export const AUTHORITIES = [
  // Canton Aargau
  { id: 'ag-mika', type: 'migration', canton: 'AG', name: 'Amt für Migration und Integration (MIKA)',
    phone: '062 835 18 60', email: 'migrationsamt@ag.ch',
    url: 'https://www.ag.ch/de/ueber-uns/verwaltung/dvi/organisation/amt-fuer-migration-und-integration' },
  { id: 'ag-tax', type: 'tax', canton: 'AG', name: 'Kantonales Steueramt Aargau',
    phone: '062 835 25 30', email: 'steueramt@ag.ch',
    url: 'https://www.ag.ch/de/themen/steuern-finanzen/steuern-startseite' },
  { id: 'ag-rav', type: 'unemployment', canton: 'AG', name: 'RAV Aargau (sieben Standorte)',
    url: 'https://www.ag.ch/de/themen/wirtschaft-arbeit/stellensuche-arbeitslosigkeit/beratung-und-vermittlung-von-stellensuchenden/regionale-arbeitsvermittlungszentren-rav' },
  { id: 'ag-sva', type: 'social_insurance', canton: 'AG', name: 'SVA Aargau',
    phone: '062 836 81 81', email: 'info@sva-ag.ch', url: 'https://www.sva-aargau.ch' },
  { id: 'ag-ipv', type: 'premium_reduction', canton: 'AG', name: 'SVA Aargau, Prämienverbilligung',
    phone: '062 836 82 97', url: 'https://www.sva-aargau.ch/pv' },
  { id: 'ag-social', type: 'social_assistance', canton: 'AG', name: 'Kantonaler Sozialdienst Aargau',
    phone: '062 835 29 90', email: 'info.ksd@ag.ch', local: true,
    url: 'https://www.ag.ch/de/themen/soziales-gesellschaft/soziale-sicherheit/sozialhilfe' },
  { id: 'ag-debt', type: 'debt_enforcement', canton: 'AG', name: 'Betreibungsämter des Kantons Aargau',
    local: true, url: 'https://www.betreibungsamt-ag.ch' },
  { id: 'ag-rent', type: 'rent_conciliation', canton: 'AG', name: 'Schlichtungsbehörden für Miete und Pacht',
    local: true,
    url: 'https://www.ag.ch/de/ueber-uns/gerichte-kanton-aargau/organisation/schlichtungsbehoerden/schlichtungsbehoerden-fuer-miete-und-pacht/schlichtungsbehoerden-nach-bezirken' },
  { id: 'ag-road', type: 'road_traffic', canton: 'AG', name: 'Strassenverkehrsamt Aargau',
    phone: '062 886 23 23', email: 'stva@ag.ch',
    url: 'https://www.ag.ch/de/themen/mobilitaet-verkehr/strassenverkehr/kontakt' },

  // All of Switzerland
  { id: 'ch-migration', type: 'migration', canton: 'CH', name: 'Migrationsbehörden aller Kantone (Liste des SEM)',
    url: 'https://www.sem.admin.ch/sem/de/home/sem/kontakt/kantonale_behoerden/adressen_kantone_und.html' },
  { id: 'ch-unemployment', type: 'unemployment', canton: 'CH', name: 'arbeit.swiss', url: 'https://www.arbeit.swiss' },
  { id: 'ch-ahv', type: 'social_insurance', canton: 'CH', name: 'Informationsstelle AHV/IV', url: 'https://www.ahv-iv.ch' },
  { id: 'ch-debt', type: 'debt_enforcement', canton: 'CH', name: 'ch.ch: Betreibungen', local: true,
    url: 'https://www.ch.ch/de/steuern-und-finanzen/schulden--betreibungen-und-konkurs/betreibungen/' },
  { id: 'ch-serafe', type: 'radio_tv_fee', canton: 'CH', name: 'Serafe AG',
    phone: '058 201 31 67', url: 'https://www.serafe.ch/de/kontakt/' },
  { id: 'ch-kv', type: 'health_insurer', canton: 'CH', name: 'Ombudsstelle Krankenversicherung',
    phone: '041 226 10 10', url: 'https://www.om-kv.ch' },
  { id: 'ch-portal', type: 'other', canton: 'CH', name: 'ch.ch, das Portal von Bund, Kantonen und Gemeinden',
    url: 'https://www.ch.ch/de/' },
];

export const LEGAL_HELP = {
  AG: { id: 'ag-legal', name: 'Unentgeltliche Rechtsauskunft, Aargauischer Anwaltsverband',
    url: 'https://www.anwaltsverband-ag.ch/index.asp?inc=rechtsauskunft.asp', free: true },
  CH: { id: 'ch-legal', name: 'Schweizerischer Anwaltsverband', url: 'https://www.sav-fsa.ch', free: false },
};

export const isCanton = (c) => Object.hasOwn(CANTONS, c);

/** Which offices belong to this letter? Always returns at least one real contact. */
export function resolveAuthorities(type, canton) {
  const t = TYPES.includes(type) ? type : 'other';
  const list = AUTHORITIES.filter((a) => a.type === t && t !== 'other' && a.canton === canton);
  if (!list.length) list.push(...AUTHORITIES.filter((a) => a.type === t && t !== 'other' && a.canton === 'CH'));
  // Another canton: also link its own official site.
  if (isCanton(canton) && !list.some((a) => a.canton === canton)) {
    const [name, domain] = CANTONS[canton];
    list.push({ id: `site-${canton}`, type: t, canton, name: `Kanton ${name}`, url: `https://www.${domain}` });
  }
  if (!list.length) list.push(AUTHORITIES.find((a) => a.id === 'ch-portal'));
  return list;
}

export const legalHelpFor = (canton) => LEGAL_HELP[canton] ?? LEGAL_HELP.CH;
