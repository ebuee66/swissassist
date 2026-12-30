import { ChevronRight, X } from 'lucide-react';
import { daysLabel, formatDate } from '@/lib/i18n';
import { TYPE_ICONS } from './icons';

/** Earlier explanations, straight from this device. */
export default function History({ t, lang, items, onOpen, onRemove }) {
  if (!items.length) return null;
  return (
    <section className="history">
      <h2>{t.history}</h2>
      <p className="small">{t.historyNote}</p>
      <ul>
        {items.map(({ id, date, result: r }) => {
          const Icon = TYPE_ICONS[r.authorityType] ?? TYPE_ICONS.other;
          const due = r.deadlines.find((d) => d.date && d.status !== 'unsure' && d.daysLeft >= 0);
          return (
            <li key={id}>
              <button type="button" className="open" onClick={() => onOpen(id)}>
                <span className="type-icon"><Icon size={22} aria-hidden="true" /></span>
                <span className="who"><strong>{r.title}</strong><span>{due ? daysLabel(lang, due.daysLeft) : formatDate(lang, date)}</span></span>
                <ChevronRight size={20} className="go-on" aria-hidden="true" />
              </button>
              <button type="button" className="drop" aria-label={`${t.remove}: ${r.title}`} onClick={() => onRemove(id)}><X size={18} aria-hidden="true" /></button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
