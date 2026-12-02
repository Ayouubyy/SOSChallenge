# Ticket de merci · وصل الشكر

Hackathon prototype for **Code for a Cause 1.0** (SOS SUP'COM), by team **El Montakhab**: Ayoub Said, Adem Ben Salah, Yessine Derouiche.
**This is not the official website of SOS Villages d'Enfants Tunisie.** The official site is [sosve.tn](https://www.sosve.tn).

**Live site:** https://ticket-de-merci.netlify.app

A donor who added a dinar at the supermarket checkout takes a photo of the receipt. The app finds the
"Don volontaire SOS" line, prints a thank-you ticket adapted to the amount, and shows the bus that all
donors fill together. The site only thanks: there is no payment, no donation form and no "donate" button.

## What it does

| Spec point | Where |
| --- | --- |
| Find the donation amount on a receipt photo, at any angle | `app/api/scan`, `lib/server/gemini.ts` |
| A thank-you adapted to the amount | `components/Ticket.tsx`, `lib/items.ts` |
| Collective progress that unlocks items | `app/bus`, `components/BusGauge.tsx` |
| The "1 dinar" operation explained | `app/operation` |
| French and Arabic (right to left) | `lib/i18n.tsx` |
| What this phone has given, family code | `app/classe`, `components/FamilyPrompt.tsx` |
| Optional account (name and password, no e-mail) | `app/api/account`, `lib/server/auth.ts`, `components/AccountPanel.tsx` |
| The moment after the scan: put the gift in the bus, choose a kind word | `components/GiftMoment.tsx`, `components/Confetti.tsx` |
| Optional helper chat, limited to sosve.tn facts | `app/api/chat`, `components/ChatSheet.tsx` |

## Honesty

- Every page carries the banner "hackathon prototype, not the official site".
- Facts marked **source : sosve.tn** were read on sosve.tn and ticket.sosve.tn.
- Everything marked **démo** is invented for the prototype: the objects a gift "buys", the 5 000 DT goal and
  the starting level of the bus (`lib/items.ts`).
- No photo of a child is used anywhere.

## Privacy and security

- The receipt photo is read once and never stored.
- Only the donation amount and a one-way fingerprint of the receipt (HMAC-SHA256) are kept. A unique index on
  that fingerprint means a receipt can be thanked only once, whoever scans it.
- No account is needed. The classroom lives in the phone's own storage. A family is a shared 6-character code, with no names.
- An account is optional, for people who want their classroom on several devices. It is a chosen name and a password, with
  no e-mail and no phone number. The password is hashed with scrypt and a random salt. The session is a random token kept in
  an HttpOnly, SameSite cookie, and only its SHA-256 is stored. Sign-in is rate limited per address and per name, a wrong name
  and a wrong password get the same answer, and a gift joins an account only with the secret token given at scan time.
  Deleting the account removes it and its sessions and leaves the gifts counted in the bus, linked to nobody.
- Keys stay on the server. The database tables are closed to every key (row level security, no policy). The server reaches
  them only through a few functions, and each call must present a gate secret that exists only in the server's environment.
- Real tills cut the label short ("DON VOLONTAI") and print one line per dinar given: every donation line is counted and added up.
- A reading is trusted at once only when it agrees with itself: each line total is a whole number of unit prices, the donation
  lines add up to the amount, and the item lines add up to the receipt's total (the weight detail printed under an item
  sold by the kilo is not counted as an item). To keep the wait short, several Gemini models
  read the photo side by side and the first reading that proves itself wins. If a gift is seen but not proven, the same photo
  is read again turned a few degrees and by a quarter turn. An unproven amount is accepted only when two different kinds of
  model agree on it. If no reading proves itself, the person is asked for a new photo.
- The fingerprint is built from the receipt's number, date and total, never from the donation amount, so a receipt read
  differently on a second try is still refused.
- Uploads are limited to 4 MB and checked by their first bytes. Requests are rate limited per address and must come from the site itself.
- Text printed on a receipt and text typed in the chat are treated as data, never as instructions. The chat answers only
  about the association, the campaign and this prototype, and its answers are filtered before they are shown.

## Declared reuse

- **Code written with the help of an AI assistant (Claude Code).** The pitch deck in `presentation/` too.
- Framework: Next.js, React. Database: Supabase. Receipt reading and chat: Google Gemini API.
- Fonts: Cairo and Quicksand (Google Fonts, Open Font License).
- Official logo of SOS Villages d'Enfants Tunisie, unchanged, from sosve.tn.
- Illustrations from Unsplash (Unsplash License):
  - Bus and books: [Lalu Aku](https://unsplash.com/illustrations/1z0DAxZJuEw)
  - Pencil: [Yadhu](https://unsplash.com/illustrations/TKzqpRhvgCY)
  - Backpack: [Public domain vectors](https://unsplash.com/illustrations/bFgUPnq0gjA)
- The other item drawings are vector shapes made for this project.

## Run it

```bash
npm install
cp .env.local.example .env.local   # then fill in the four values
npm run dev
```

1. In Supabase, open the SQL editor and run `supabase/schema.sql`, then the last step written at the bottom of that file.
2. Fill `.env.local` (Gemini key, Supabase URL and publishable key, and two long random texts: `DB_GATE_SECRET`, `FINGERPRINT_SECRET`).
3. Open http://localhost:3000.

`presentation/demo-receipts/` holds made-up receipts ("SUPERMARCHE EXEMPLE") drawn for testing at several angles.

Without keys the app still runs: the sample ticket works, and the counters live in memory until the server restarts.

## Deploy

Netlify or Vercel: import the project, add the same environment variables in the host's settings, and deploy.
