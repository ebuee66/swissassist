# SwissAssist

A web app that explains Swiss official letters in 12 languages.

**Try it:** https://swissassist.vercel.app  
**Demo video:** https://youtu.be/LJcLtcNrszE

## Why I made it

For a foreigner in Switzerland it can be hard to find the right information. Even when it is not hard, it takes time. You contact an office and wait until they get back to you. For people who are new here and do not speak the language at all, it is even harder.

I am a foreigner here myself, and I wanted to make this shorter and easier.

I made a first version in spring 2026 and rebuilt it from scratch in December. The idea is mine, the code was written with Claude. I had three rules from the start:

- no misleading information
- real official sources
- the app must not play lawyer

## What it does

- Take a photo of a letter or paste the text. You see what is asked, by when, and which office can help.
- Ask a question. The answer comes only from official websites and shows its sources.
- Find the contact of the right office.
- Write a simple reply, for example to ask for more time.
- Listen to the explanation, if your device has a voice for your language.

Languages: German, English, Turkish, Ukrainian, Russian, Albanian, Portuguese, Spanish, Arabic, Dari, Pashto and Tigrinya.

**Not legal advice. Not part of any authority.**

## How it avoids wrong information

A language model can sound sure and still be wrong, so the app does not simply trust it.

| Risk | What the code does |
| --- | --- |
| Invented phone numbers or links | The model may only choose an office *type* and a canton. Contacts come from a fixed list in `lib/authorities.js`. |
| Invented deadlines or amounts | Every claim needs a quote from the letter. `lib/verify.js` checks that the quote stands in the text and that the date or amount stands in the quote. If not, it is shown as "not confirmed". |
| Wrong day counting | Dates are calculated in code (`lib/dates.js`). A period like "within 30 days" is never turned into an end date. |
| Answers from memory or from blogs | Questions are answered by retrieval: the search is limited to official domains and each answer shows its sources. No official source, no answer (`lib/answer.js`). |
| Playing lawyer | The prompts forbid legal judgement. Decisions that can be contested always show where to get legal help. |
| Harmful reply letters | Only four simple requests are possible. No replies to debt enforcement or court letters. `lib/reply.js` blocks drafts with legal terms and marks numbers that are not in the letter. |
| Private data | AHV number, IBAN, phone and email are masked in pasted text before it leaves the browser. The server stores nothing. Explanations are kept only in the browser, without photos or letter text, and can be switched off. The app asks for consent before the first letter is sent. |

For photos and scans there is no text to compare with, so the app asks the reader to compare dates and amounts with the original.

## Flow

```
photo, PDF or text
  -> browser: shrink photos, mask personal numbers
  -> /api/analyze: Claude fills a fixed JSON schema, with quotes
  -> verify.js: checks quotes, dates, amounts
  -> authorities.js: adds the real office
question
  -> /api/ask: web search on official domains only
  -> answer.js: keeps official citations, marks unsourced numbers
```

## Run it

Needs Node 20.9 or newer.

```
npm install
cp .env.example .env.local   # add your Anthropic API key
npm run dev
```

The sample letter works without a key.

`npm test` runs the checks. `npm run check-links` opens every link in the directory.

## Limits

- Detailed contacts exist for canton Aargau. Other cantons get the national office and their canton's website.
- The rate limit is kept in memory. Set a monthly spend limit in the Claude Console before going public.
- Translations were not reviewed by native speakers yet. The app says so in every machine-translated language.
- Reading aloud needs a voice on the device. There is often none for Pashto, Dari or Tigrinya.
- The privacy text in `lib/legal.js` is a careful draft, not checked by a lawyer.
