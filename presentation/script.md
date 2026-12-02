# Ticket de merci · وصل الشكر — speaker script

Team **El Montakhab**: Ayoub Said, Adem Ben Salah, Yessine Derouiche.

Two presenters, Adem Ben Salah and Yessine Derouiche: **Speaker A** and **Speaker B** (decide between you who is which). They alternate slide by slide.
Talk: about 4 minutes. Live demo: 60 to 90 seconds. Total: about 5 and a half minutes.

Deck controls: `→` or `space` or a tap = next slide. `←` = back. `F` = full screen. `Home` = first slide.
Whoever is not speaking presses the key.

---

## Before you go on stage

- The public URL is already on slide 11: ticket-de-merci.netlify.app. The team name and the members are there too.
- Slide 12 is the thank-you slide: press `→` after the live demo and say the close on it.
- Slides 13 and 14 are backup slides for questions (architecture and security). They are not part of the talk.
- Test receipts for the demo are in `demo-receipts/`. Each one works once on the live site, so keep them unscanned until you are on stage.
- Replace the "logo SOS" plates with the official logo file if you have it. Do not redraw it.
- Open the deck in full screen on slide 1. Reload it once so the first ticket prints when you start.
- On the demo phone: open the public URL, set the language to French, and keep the screen awake.
- Print the sample receipt on paper. **A receipt can be thanked only once**, so the receipt you scan on stage must be one the app has never seen. Rehearse with a different receipt, or ask the developer to clear the rehearsal scan before the pitch.
- Decide who holds the phone (Speaker B) and who talks during the demo (Speaker A).

---

## Slide by slide

| # | Slide | Speaker | Time | Running total |
|---|-------|---------|------|---------------|
| 1 | Title | A | 0:15 | 0:15 |
| 2 | The problem | B | 0:25 | 0:40 |
| 3 | The idea | A | 0:25 | 1:05 |
| 4 | How it works | B | 0:25 | 1:30 |
| 5 | The thank-you | A | 0:25 | 1:55 |
| 6 | This gift, my gifts, our gifts | B | 0:30 | 2:25 |
| 7 | The "1 dinar" operation | A | 0:20 | 2:45 |
| 8 | Honest and safe | B | 0:25 | 3:10 |
| 9 | Built for everyone | A | 0:20 | 3:30 |
| 10 | Tech and what is reused | B | 0:20 | 3:50 |
| 11 | Live demo | A talks, B holds the phone | 0:10 + demo 1:00–1:30 + close 0:10 | about 5:30 |

### Slide 1 — Title (Speaker A, 15 seconds)

*Let the ticket finish printing before you speak.*

> Good morning. We are El Montakhab. This is "Ticket de merci". In Arabic, "wasl esh-shokr".
> One sentence: your dinar has arrived, and here is your thank-you receipt.
> This is a hackathon prototype. It is not the official SOS site.

### Slide 2 — The problem (Speaker B, 25 seconds)

> At the supermarket checkout, a shopper adds one dinar for SOS Villages d'Enfants.
> On the receipt it becomes one line: "Don volontaire SOS".
> And then, nothing. The donor never sees what that dinar became.
> The cause is real. More than sixty thousand children face the risk of dropping out of school each year in Tunisia. That number comes from sosve.tn.

### Slide 3 — The idea (Speaker A, 25 seconds)

> Our idea is simple. The donor gave SOS a line on a receipt. So SOS gives a receipt back.
> In Arabic there is one word for it: "wasl". It means "arrived". It also means "receipt".
> So our message is: "Your dinar has arrived, and this is the receipt of thanks."
> A receipt, answered by a receipt.

### Slide 4 — How it works (Speaker B, 25 seconds)

> Three steps. One: the donor takes a photo of the supermarket receipt. Tilted, upside down, crumpled, it does not matter.
> Two: our server reads the photo with Gemini vision and finds the amount on the "Don volontaire SOS" line.
> Three: the phone prints a thank-you ticket, like a small thermal printer.
> The donor fills in nothing. No form.

### Slide 5 — The thank-you (Speaker A, 25 seconds)

> The ticket does not show text lines. It shows a drawing of a school item.
> From one to five dinars, one small item: a pencil, a pen, a pencil case or a notebook.
> From five to ten, a backpack or the school bus. Ten and more, several items at once.
> The item is picked at random, so each ticket is a small surprise.
> The ticket says "par exemple", because these equivalences are ours. They carry a "démo" label.

### Slide 6 — This gift, my gifts, our gifts (Speaker B, 30 seconds)

> The app has three views.
> The ticket is this gift.
> "Ma classe" is everything I gave: a classroom that fills up, ticket after ticket. It is remembered on my phone. I can also share a family code with my household.
> "Le bus" is all donors together. A school bus fills with liquid. Pens unlock at twenty-five percent, notebooks at fifty, books at seventy-five, the bus at one hundred.
> After my scan, I see the level rise by my share. The percentage you see here is a demo value.

### Slide 7 — The "1 dinar" operation (Speaker A, 20 seconds)

> The app also explains the real operation, with facts from sosve.tn.
> It runs from the sixteenth of October 2026 to the second of January 2027, in Magasin Général, Géant, Carrefour and Monoprix.
> The gift is optional, one dinar or more, with no fees or commissions deducted.
> The official site asks you to upload the receipt and write a wish. Our prototype replaces that last step with the thank-you ticket.

### Slide 8 — Honest and safe (Speaker B, 25 seconds)

> We followed the golden rule: the site thanks, it never collects. No payment, no form, no donate button.
> Every real fact shows its source. Every number we invented shows "démo".
> A receipt can be thanked only once, even by two different people. We keep a one-way fingerprint of the receipt.
> The photo is never stored. And the Gemini key stays on the server.

### Slide 9 — Built for everyone (Speaker A, 20 seconds)

> Many donors are older, so we designed for them first.
> Big type. One main action per screen. It is made for a phone.
> It works in French and in Arabic, with a true right-to-left layout.
> And it follows the SOS charter: the colors, the fonts and the warm tone of sosve.tn.

### Slide 10 — Tech and what is reused (Speaker B, 20 seconds)

> The stack is small. A Next.js web app on Netlify. Supabase for the database. The Gemini API to read the receipt and to answer the help chat.
> We declare what we reused. The code was written with AI assistance, with Claude Code. The illustrations come from Unsplash and are credited.
> We directed the work, we tested it, and we can explain every part.

### Slide 11 — Live demo (Speaker A talks, Speaker B holds the phone)

Intro (10 seconds):

> Now let us show you. The site is live at this address.

### Slide 12 — Thank you (the close, after the live demo)

Press `→` when the demo is over. The thank-you ticket prints with the team's names. Say the close on this slide (see the demo block below).

### Slides 13 and 14 — backup for questions (not part of the talk)

Press `→` from the thank-you slide for slide 13, and again for slide 14. Show them only if a judge asks.

**Slide 13, "From photo to thank-you."** For "how does it work?" or "what if the AI is wrong?":

> The phone sends the photo to our server on Netlify. The server asks Gemini to read it, and keeps amounts and fingerprints in Supabase.
> Five steps. The photo is checked. Several models read it side by side. The server verifies that the lines add up to the total. The fingerprint confirms the receipt is new. Then the ticket prints.
> If the sums do not prove the reading, the photo is read again, turned. If it is still not proven, we ask for a new photo. We never guess.

**Slide 14, "Security at every step."** For any security question:

> Every request must come from our own pages, and it is rate limited. The photo is checked and never stored.
> The model's answer is treated as untrusted: the receipt's own sums must prove it. The database tables are closed to every key; the server goes through a few functions that need a secret.
> Secrets stay on the server. An account is optional, with no e-mail and a scrypt hash. The chat only uses facts from sosve.tn.

---

## Live demo block (60 to 90 seconds)

Speaker B does the steps. Speaker A says the lines. Show the phone to the judges, or mirror it on the screen if you can.

| Step | Speaker B does | Speaker A says |
|------|----------------|----------------|
| 1 | Opens the public URL on the phone. | "This is the public site, on a normal phone." |
| 2 | Taps **"Scanner mon ticket"**. | "One big button. Scan my receipt." |
| 3 | Photographs the paper sample receipt, **tilted on purpose**. | "We take the photo badly on purpose. The server finds the amount." |
| 4 | Waits. The thank-you ticket prints. | "The ticket prints. This time the surprise is a … [name the item]." |
| 5 | Opens **"Le bus"**. | "Here is the bus. Watch the level rise by our share." |
| 6 | Opens **"Ma classe"**. | "And here is my classroom, with the item we just received." |
| 7 | Switches the language to **Arabic**. | "The same screens in Arabic, right to left." |
| 8 | Scans **the same receipt again**. | "Now we try to cheat and scan the same receipt again." |
| 9 | Shows the refusal message. | "It is refused. This receipt was already thanked." |

Close (Speaker A, 10 seconds, on slide 12, the thank-you ticket):

> One dinar, one receipt, one thank-you. Merci. Shokran.

---

## If the live demo fails

Stay calm and say it out loud: "The network is slow, so we will show you the example ticket."

1. **The camera or the reading fails.** Tap the **"ticket d'exemple"** button in the app. It prints a sample ticket without a photo. Then continue from step 5 (the bus, "Ma classe", Arabic).
2. **The site does not load or the network is down.** Go back to the deck and use the animations:
   - Slide 4: the photo at any angle, the amount found, the ticket printing.
   - Slide 5: the ticket reprints with a new amount and a new item every few seconds.
   - Slide 6: the classroom fills and the bus level rises.
   - Slide 8: the "déjà remercié" stamp shows what the second scan does.
3. **The repeat scan is not refused.** Do not insist. Say: "The rule is one receipt, one thank-you. We store a fingerprint to enforce it." Then move to the close.

Never fill the silence with new claims. Only say what the prototype really does.

---

## Five likely questions from the judges

**1. Why is there no donate button?**
(Speaker B) Because the brief says the site thanks and never collects. The gift already happened at the checkout. If we asked again, the thank-you would turn into a request. It is also safer: we never touch payment data.

**2. How do you stop a receipt from being used twice?**
(Speaker A) When a receipt is read, we compute a one-way fingerprint of it and we store only that fingerprint. If the same receipt comes back, from the same phone or from another person, the fingerprint already exists and the app says it was already thanked. We cannot rebuild the receipt from the fingerprint.

**3. What is real and what is demo?**
(Speaker B) The facts about SOS and the campaign are real and come from sosve.tn and its campaign page: the dates, the four supermarket chains, the sixty thousand children, the ten thousand eight hundred children supported. The school-item equivalences, the bus percentage and the bus goal are invented by us. In the app, real facts carry a "source : sosve.tn" chip and invented numbers carry a "démo" chip.

**4. What data do you keep?**
(Speaker A) Very little. We keep the fingerprint of the receipt and the amount, so the bus can add up. The photo is never stored. The classroom is remembered on the phone. An account is optional: a chosen name and a password, no e-mail, no phone number, and the password is stored only as a salted scrypt hash. A family is only a shared six-character code, with no names. There is no payment data either.

**5. What did the AI write?**
(Speaker B) We say it on the slide: the code was written with AI assistance, using Claude Code, and this deck too. The idea, the rules, the wording and the choices are ours. We tested everything and we can explain each part. At run time, Gemini only reads the amount on the receipt. The illustrations come from Unsplash and are credited.

---

## Words to say the same way every time

- Product name: "Ticket de merci" (French), "wasl esh-shokr" (Arabic: وصل الشكر).
- The receipt line: "Don volontaire SOS".
- The three views: "le ticket", "Ma classe", "le bus".
- Always say "prototype". Never say "the official site".
- Never ask the audience to donate.
