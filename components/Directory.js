'use client';
import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { AUTHORITIES, CANTONS, CHECKED_ON, TYPES } from '@/lib/authorities';
import { fold, formatDate } from '@/lib/i18n';
import { TYPE_ICONS } from './icons';
import CantonSelect from './CantonSelect';
import Office from './Office';

function officesFor(canton) {
  if (canton === 'CH') return AUTHORITIES;
  // The canton's own offices, plus the national ones for everything it lacks.
  const own = AUTHORITIES.filter((a) => a.canton === canton);
  const [name, domain] = CANTONS[canton];
  return [
    ...own, ...AUTHORITIES.filter((a) => a.canton === 'CH' && !own.some((o) => o.type === a.type)),
    { id: `site-${canton}`, type: 'other', canton, name: `Kanton ${name}`, url: `https://www.${domain}` },
  ];
}

export default function Directory({ t, lang, canton, setCanton }) {
  const [query, setQuery] = useState('');
  const words = fold(query).split(/\s+/).filter(Boolean);
  const list = officesFor(canton)
    .filter((o) => { const hay = fold(`${o.name} ${t.types[o.type]}`); return words.every((w) => hay.includes(w)); })
    .sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type));

  return (
    <div className="directory">
      <h1>{t.offices}</h1>
      <div className="filters">
        <div className="field">
          <Search size={20} aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchOffices} aria-label={t.searchOffices} />
        </div>
        <CantonSelect t={t} canton={canton} setCanton={setCanton} />
      </div>
      {list.length === 0 && <p className="note" role="status">{t.noOffice}</p>}
      <ul className="offices">
        {list.map((o) => {
          const Icon = TYPE_ICONS[o.type];
          return (
            <li key={o.id}>
              <details name="office">
                <summary>
                  <span className="type-icon"><Icon size={22} aria-hidden="true" /></span>
                  <span className="who"><strong>{t.types[o.type]}</strong><bdi>{o.name}</bdi></span>
                  <ChevronDown size={20} className="chev" aria-hidden="true" />
                </summary>
                <div className="fold-body">
                  <Office t={t} office={o} showName={false} />
                  {o.local && <p className="small">{t.officeLocal}</p>}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <p className="small">{t.checkedOn} {formatDate(lang, CHECKED_ON)}</p>
    </div>
  );
}
