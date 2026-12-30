import { CANTONS } from '@/lib/authorities';

export default function CantonSelect({ t, canton, setCanton }) {
  return (
    <label className="canton">
      <span>{t.canton}</span>
      <select value={canton} onChange={(e) => setCanton(e.target.value)}>
        <option value="CH">{t.allCantons}</option>
        {Object.entries(CANTONS).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}
      </select>
    </label>
  );
}
