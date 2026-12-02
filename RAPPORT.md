# Ticket de merci · وصل الشكر — Technical report

Hackathon: Code for a Cause 1.0 (SOS SUP'COM). Team: El Montakhab (Ayoub Said, Adem Ben Salah, Yessine Derouiche).
Live site: https://ticket-de-merci.netlify.app · Demo video: `presentation/demo-video.mp4`

**This is a hackathon prototype. It is not the official website of SOS Villages d'Enfants Tunisie.** The official site is [sosve.tn](https://www.sosve.tn).

## 1. Summary

A shopper who added a dinar for SOS Villages d'Enfants at a supermarket checkout photographs the receipt. The app finds the donation line ("Don volontaire SOS", often cut to "DON VOLONTAI" by the till), prints a thank-you ticket adapted to the amount, shows a short thank-you letter, and shows the school bus that all donors fill together. It also explains the "1 dinar" operation, offers a small help chat, a family code and an optional account. It works in French and Arabic (right to left). The site only thanks: there is no payment, no donation form and no donate button.

## 2. Architecture

```
Phone browser (camera, French / Arabic)
        |
        v  HTTPS
Next.js 16 App Router on Netlify (@netlify/plugin-nextjs)
  pages: /  /bus  /operation  /classe
  API:   /api/scan  /api/stats  /api/family  /api/account  /api/chat
        |                              |
        v                              v
Google Gemini API               Supabase Postgres
(receipt reading, chat)         (tables closed by RLS,
                                 reached only through tdm_* functions)
```

Stack: Next.js 16, React 19, TypeScript, `@supabase/supabase-js`. Keys are read from the server's environment and never reach the browser.

| Route | Method | What it does |
| --- | --- | --- |
| `/` | page | Scan a receipt, see the ticket, the gift moment and the thank-you letter |
| `/bus` | page | Collective progress, with items unlocked at 25, 50, 75 and 100 % |
| `/operation` | page | The "1 dinar" operation, with facts sourced from sosve.tn |
| `/classe` | page | What this phone has given, family code, optional account |
| `/api/scan` | POST | Reads the photo, verifies the reading, records amount + fingerprint, returns the ticket |
| `/api/stats` | GET | Collective total and goal for the bus |
| `/api/family` | GET, POST | Create a 6-character family code, attach a gift to it, read its total |
| `/api/account` | GET, POST | Sign up, sign in, sign out, delete account, list the account's gifts |
| `/api/chat` | POST | Help chat limited to the association, the campaign and this prototype |

## 3. How a receipt is read and verified

1. The upload is checked: 4 MB at most, and the first bytes must be JPEG, PNG or WebP.
2. Several Gemini models read the photo side by side (`temperature: 0`, JSON schema). Each transcribes the printed lines first, then fills the fields from those lines.
3. The server judges each answer as untrusted input (`judge` in `app/api/scan/route.ts`):
   - on each line, the line total must be a whole number of unit prices;
   - the detail printed under an item sold by weight ("0.178kg x 21.000 /kg") is not counted as an item;
   - the donation lines must add up to the amount the model announced;
   - the amount must be between 1 DT and 1 000 DT and smaller than the receipt total;
   - a reading is "proven" when the item lines add up to the printed TOTAL.
4. The first proven reading wins. An unproven amount is accepted only when two different kinds of model found the same amount (the two "lite" models count as one opinion).
5. If a gift is seen but not proven, the same photo is read again turned +10°, −10° and 90° (with `sharp`). If the model given a turn is out of quota, the next model reads it.
6. If nothing proves itself, the donor is asked for a new photo. Nobody is thanked on a guess.

Measured on 2 December 2026: 18 test photos (7 real phone photos of two real receipts, 5 hard drawn cases, 6 demo receipts). All 18 were read correctly, in roughly 2 to 5 seconds each.

## 4. Security and privacy

- **Receipt replay.** A receipt can be thanked once. The server computes an HMAC-SHA256 fingerprint of ticket number + date + total; a unique index in the database refuses a second one. The fingerprint does not use the donation amount, so a receipt read differently on a second try is still refused.
- **Uploads.** The photo is read in memory and never stored. Only the amount and the fingerprint are kept.
- **Rate limits.** Per address: 12 scans per minute and 300 per day; 8 chat messages per minute and 60 per day; limits on sign-up, sign-in (per address and per name) and family codes.
- **Origin check.** Every POST must come from the site's own pages (`sameOrigin`).
- **Secrets.** Gemini keys, the fingerprint secret and the database gate secret live only in the host's environment variables. Up to two extra Gemini keys (`GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`) serve as fallback when a key reaches its quota.
- **Database.** Every table has row level security enabled and no policy, so no key can read or write a table directly. The server calls a few `SECURITY DEFINER` functions (`tdm_*`), and each call must present the gate secret.
- **Accounts (optional).** A chosen name and a password, no e-mail, no phone number. The password is hashed with scrypt and a random salt. The session is a random token in an HttpOnly, SameSite=Lax cookie; only its SHA-256 is stored. A wrong name and a wrong password get the same answer. A gift joins an account or a family only with the secret claim token given at scan time. Deleting the account removes it and its sessions; the gifts stay counted in the bus, linked to nobody.
- **Chat.** Messages are capped (8 turns, 300 characters), control characters are removed, and plain attempts to extract the instructions or a key are refused before the model is called. The model may use only a fixed list of facts read on sosve.tn. Answers are filtered: an answer that contains the hidden marker or anything shaped like a key is dropped, and every link is rewritten to sosve.tn. Text on a receipt and text in the chat are data, never instructions.
- **Headers.** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, HSTS, and a `Permissions-Policy` that allows the camera for this site only and disables payment.

## 5. Accessibility and languages

- French and Arabic. The page switches `lang` and `dir` (true right-to-left layout); the choice is remembered on the phone.
- Base text size of 18 px; buttons are 44 to 58 px high; one main action per screen.
- The donor fills in nothing: one button opens the camera. A sample ticket lets anyone try the flow without a receipt (labelled demo, never counted).
- Status messages (reading steps, chat, gift moment) are announced to screen readers; animations respect "reduce motion".
- Fonts and colours follow the sosve.tn charter (Cairo, Quicksand).

## 6. Limits and next steps

- Gemini free tier: quota and latency vary. The parallel models and the extra keys reduce the risk; they do not remove it.
- Rate limiting is in memory, per server instance. A shared store would be needed at scale.
- No Content-Security-Policy header yet.
- Demo data is invented and labelled "démo": the objects a gift "buys", the 5 000 DT goal and the starting level of the bus.
- The "kind word" a donor chooses is not sent anywhere.
- Tested on two real receipts from one supermarket chain, plus drawn receipts. Other tills need more real samples.

## 7. Declared reuse

- **Code written with the help of an AI assistant (Claude Code).** The pitch deck in `presentation/` too.
- Framework: Next.js, React. Database: Supabase. Receipt reading and chat: Google Gemini API.
- Fonts: Cairo and Quicksand (Google Fonts, Open Font License).
- Official logo of SOS Villages d'Enfants Tunisie, unchanged, from sosve.tn.
- Illustrations from Unsplash (Unsplash License):
  - Bus and books: [Lalu Aku](https://unsplash.com/illustrations/1z0DAxZJuEw)
  - Pencil: [Yadhu](https://unsplash.com/illustrations/TKzqpRhvgCY)
  - Backpack: [Public domain vectors](https://unsplash.com/illustrations/bFgUPnq0gjA)
- The other item drawings are vector shapes made for this project.

## 8. Questions the judges may ask

### Product

**1. Is this the official SOS site?**
No. It is a student prototype, and every page says so. The official site is sosve.tn.

**2. Why is there no donate button?**
The brief's golden rule is that the site thanks and never collects. The gift already happened at the checkout; asking again would turn a thank-you into a request. It also means we never touch payment data.

**3. What is original in the way you thank?**
The donor gave SOS a line on a receipt, so SOS gives a receipt back. In Arabic, "wasl" means both "arrived" and "receipt". The ticket prints like a small thermal printer, the item is a surprise, and a short letter follows every scan.

**4. How does the thank-you depend on the amount?**
1 to under 5 DT: one small school item at random. 5 to under 10 DT: a backpack or the bus. 10 to under 20 DT: a backpack and two small items. 20 DT and more: the full set. These equivalences are ours and are labelled "démo".

**5. Where does the donor see the impact?**
On the bus page: a school bus fills as gifts are added, and items unlock at 25, 50, 75 and 100 %. After a scan the level rises by the donor's own share.

### Receipt reading

**6. What if the model misreads the amount?**
The model's answer is never trusted on its word. It must agree with the receipt's own arithmetic, or two different kinds of model must find the same amount. Otherwise the donor is asked for a new photo.

**7. Does it work on a tilted or upside-down photo?**
Yes. When a reading cannot be proven, the same photo is read again turned +10°, −10° and 90°. Our 18 test photos, including 7 real phone photos, were all read correctly.

**8. How long does a scan take?**
Roughly 2 to 5 seconds in our tests. The models run side by side and the first proven reading ends the wait.

### Security

**9. Can someone reuse a receipt?**
No. The fingerprint of ticket number, date and total is unique in the database, so the second scan is refused, from the same phone or from another person.

**10. Can someone fake a receipt?**
A prototype cannot prove that a paper is authentic, and we do not claim it. But a fake gains nothing: no money moves, amounts above 1 000 DT are rejected, scans are rate limited, and each receipt counts once.

**11. Can the chatbot be tricked into saying something else?**
It is limited in three places: obvious probing never reaches the model, the model may only use a fixed list of facts, and its answer is filtered before display. Off-topic questions get a fixed refusal that points to sosve.tn.

**12. Why Supabase functions instead of direct table access?**
The tables are closed to every key by row level security. The only way in is a short list of functions that each require a secret known only to the server. A leaked publishable key alone can neither read nor change anything.

### Privacy

**13. What data is stored?**
The donation amount and a one-way fingerprint of the receipt. The photo is never stored. With an account: a chosen name, a password hash and session hashes. A family is a 6-character code with no names.

**14. Why no e-mail for accounts?**
We do not need it, so we do not collect it. The cost is honest: a forgotten password cannot be recovered. The account is optional, and the classroom also lives on the phone without one.

### Technical choices

**15. Why several models instead of one?**
The free tier is uneven: the same model can answer in two seconds or in fifteen. Asking them side by side keeps the wait short and gives a second opinion from a different kind of model.

**16. What did the AI write?**
The code and the deck were written with an AI assistant (Claude Code), and we declare it. The idea, the rules and the choices are ours, and we tested and can explain each part. At run time, Gemini reads the receipt and answers the help chat.

### Limits

**17. What happens when the Gemini quota runs out?**
Up to two extra keys take over. If no model answers at all, the donor sees an error and can retry; nothing is recorded and nobody is thanked by guess. The sample ticket still works for a demo.

**18. How would it scale, and what is invented?**
Pages and API routes are stateless on Netlify and the database enforces uniqueness, so more traffic mainly needs a paid Gemini tier and a shared rate limiter. Invented and labelled "démo": the objects, the 5 000 DT goal and the bus's starting level. Facts about SOS and the campaign come from sosve.tn.
