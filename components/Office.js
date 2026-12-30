import { ExternalLink, Mail, Phone } from 'lucide-react';

// One real contact from lib/authorities.js. Names stay in German, as on the door.
export default function Office({ t, office: o, extra, showName = true }) {
  return (
    <div className="office">
      {showName && <p className="office-name"><bdi>{o.name}</bdi>{extra && ` (${extra})`}</p>}
      <div className="contact">
        {o.phone && <a href={`tel:+41${o.phone.replace(/\s/g, '').slice(1)}`}><Phone size={18} aria-hidden="true" /><span dir="ltr">{o.phone}</span></a>}
        {o.email && <a href={`mailto:${o.email}`} title={o.email}><Mail size={18} aria-hidden="true" />{t.email}</a>}
        <a href={o.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.website}: ${o.name}`}><ExternalLink size={18} aria-hidden="true" />{t.website}</a>
      </div>
    </div>
  );
}
