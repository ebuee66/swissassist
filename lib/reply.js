// Rules for reply letters. Checked here in code, whatever the model wrote.

// For these letters one wrong sentence can cost a right or admit a debt.
const NO_REPLY = ['debt_enforcement', 'court'];

/** Which simple requests make sense for this letter? None = point to legal help. */
export function replyKinds(authorityType, contested) {
  if (NO_REPLY.includes(authorityType)) return [];
  // Legal time limits cannot be extended by asking, so never suggest that.
  return ['more_time', 'instalments', 'copy', 'explain'].filter((k) => !(contested && k === 'more_time'));
}

const LEGAL_WORDS = /einsprache|einspruch|beschwerde|rekurs|rechtsvorschlag|berufung|\bklage|rechtswidrig|opposition|recours|ricorso|reclamo/i;

const numbersIn = (s) => String(s ?? '').replace(/(?<=\d)['’](?=\d{3})/g, '').match(/\d+/g) ?? [];

export function checkReply(raw, known) {
  const body = String(raw?.body ?? '').trim();
  const subject = String(raw?.subject ?? '').trim();
  if (raw?.status !== 'ok' || !body || LEGAL_WORDS.test(`${subject} ${body}`)) return { status: 'legal' };
  const allowed = new Set(numbersIn(known).map(Number));
  const strange = [...new Set(numbersIn(`${subject} ${body}`).filter((n) => !allowed.has(Number(n))))];
  return { status: 'ok', subject, body, meaning: String(raw.meaning ?? '').trim(), strange };
}
