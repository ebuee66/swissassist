// Protects the API budget when the site is public. It lives in memory, so each
// server instance counts on its own. The real safety net is the monthly spend
// limit in the Claude Console.
const HOUR = 3600000;
const perIp = new Map();
let day = { start: 0, count: 0 };

export function allow(ip, now = Date.now()) {
  const hourly = Number(process.env.LIMIT_PER_HOUR ?? 15);
  const daily = Number(process.env.LIMIT_PER_DAY ?? 200);
  if (now - day.start > 24 * HOUR) day = { start: now, count: 0 };
  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= hourly || day.count >= daily) return false;
  recent.push(now);
  day.count++;
  if (perIp.size > 5000) perIp.clear();
  perIp.set(ip, recent);
  return true;
}

export const clientIp = (request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
