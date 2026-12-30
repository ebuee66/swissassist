import { AppError, askOfficial } from '@/lib/claude';
import { isCanton } from '@/lib/authorities';
import { todayInZurich } from '@/lib/dates';
import { redact } from '@/lib/redact';
import { allow, clientIp } from '@/lib/ratelimit';
import { pickLang } from '@/lib/i18n';

export const maxDuration = 60;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const question = redact(body.question).text.trim().slice(0, 500);
    if (question.length < 5) throw new AppError('too_short');
    if (!allow(clientIp(request))) throw new AppError('rate_limited', 429);

    return Response.json(await askOfficial({
      question,
      summary: redact(body.summary).text.slice(0, 600),
      canton: isCanton(body.canton) ? body.canton : 'CH',
      lang: pickLang(body.lang),
      today: todayInZurich(),
    }));
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    return Response.json({ error: e.code ?? 'failed' }, { status: e.status ?? 500 });
  }
}
