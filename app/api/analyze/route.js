import { AppError, analyzeLetter } from '@/lib/claude';
import { readLetter } from '@/lib/files';
import { buildResult } from '@/lib/verify';
import { todayInZurich } from '@/lib/dates';
import { allow, clientIp } from '@/lib/ratelimit';
import { pickLang } from '@/lib/i18n';

export const maxDuration = 60;

export async function POST(request) {
  try {
    const form = await request.formData().catch(() => { throw new AppError('bad_file'); });
    const lang = pickLang(form.get('lang'));
    const files = form.getAll('files').filter((f) => typeof f !== 'string' && f.size > 0);
    const { content, sourceText } = await readLetter({ text: String(form.get('text') ?? ''), files });
    if (!allow(clientIp(request))) throw new AppError('rate_limited', 429);

    const today = todayInZurich();
    const raw = await analyzeLetter({ content, lang, today });
    return Response.json(buildResult(raw, { sourceText, today, lang }));
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    return Response.json({ error: e.code ?? 'failed' }, { status: e.status ?? 500 });
  }
}
