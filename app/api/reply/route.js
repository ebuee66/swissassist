import { AppError, draftReply } from '@/lib/claude';
import { REPLY_KINDS } from '@/lib/prompts';
import { checkReply, replyKinds } from '@/lib/reply';
import { todayInZurich } from '@/lib/dates';
import { redact } from '@/lib/redact';
import { allow, clientIp } from '@/lib/ratelimit';
import { pickLang } from '@/lib/i18n';

export const maxDuration = 60;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const kind = REPLY_KINDS.includes(body.kind) ? body.kind : null;
    if (!kind) throw new AppError('failed');
    if (!replyKinds(body.authorityType, Boolean(body.contested)).includes(kind)) return Response.json({ status: 'legal' });
    if (!allow(clientIp(request))) throw new AppError('rate_limited', 429);

    const letter = redact(body.letter).text.slice(0, 2500);
    const wish = redact(body.wish).text.slice(0, 400);
    const today = todayInZurich();
    const raw = await draftReply({ kind, letter, wish, lang: pickLang(body.lang), today });
    return Response.json(checkReply(raw, `${letter} ${wish} ${today}`));
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    return Response.json({ error: e.code ?? 'failed' }, { status: e.status ?? 500 });
  }
}
