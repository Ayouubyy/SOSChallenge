import { GOAL_MILLIMES, SEED_MILLIMES, pickItems } from "@/lib/items";
import { geminiConfigured, readModels, readReceipt, type ReceiptReading } from "@/lib/server/gemini";
import { currentAccount } from "@/lib/server/auth";
import { rotated } from "@/lib/server/rotate";
import { attachAccount, insertDonation, totalMillimes } from "@/lib/server/store";
import { allow, clientIp, fingerprint, json, sameOrigin, sniffImage } from "@/lib/server/util";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BYTES = 4_000_000;
const MIN_MILLIMES = 1000; // the campaign is "1 dinar or more": anything smaller is a misread (often the stamp duty)
const MAX_MILLIMES = 1_000_000; // 1 000 DT: anything above is treated as a misread

const toMillimes = (dinars: number) => Math.round(dinars * 1000);

type Verdict =
  | { kind: "ok"; amount: number; total: number | null; reading: ReceiptReading; anchored: boolean }
  | { kind: "stop"; status: "not_receipt" | "no_line" | "unreadable" }
  | { kind: "doubt" };

// Tills cut labels short: real receipts print "DON VOLONTAI", without the word SOS.
const DON_LINE = /(\bdons?\s+vol|\bdons?\b.*\b(sos|villages?|enfants?)\b|\bsos\b.*\bdons?\b|تبرع)/i;
// Lines that are never a gift, whatever else they contain ("= T O T A L" is printed with spaces).
const NEVER = /t\s*o\s*t\s*a\s*l|net\s+a\s+payer|esp[eè]ces|timbre|rendu|\btva\b|carte/i;
const isDonationLine = (line: string) => DON_LINE.test(line) && !NEVER.test(line);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((l): l is string => typeof l === "string") : []);
const squash = (s: string) => s.replace(/\s+/g, " ").trim().toUpperCase();

/**
 * The line total, printed last on a transcribed line: "1 DON VOLONTAI 1.000 1.000" gives 1000 millimes.
 * When the line also shows a unit price, the total must be a whole number of unit prices: this catches
 * a total picked from a neighbouring row on a tilted photo. The first column is not trusted as a quantity,
 * because some tills leave "1" there and show a quantity only through the total ("1 MINI SCHNECK 0.550 1.100").
 * NaN means the line contradicts itself or has no amount.
 */
function amountOnLine(line: string): number {
  const amounts = [...line.matchAll(/(\d{1,4})[.,](\d{3})(?!\d)/g)].map((m) => parseInt(m[1], 10) * 1000 + parseInt(m[2], 10));
  if (amounts.length >= 2) {
    const total = amounts[amounts.length - 1];
    const unit = amounts[amounts.length - 2];
    if (unit <= 0) return NaN;
    return total % unit === 0 ? total : NaN;
  }
  if (amounts.length === 1) return amounts[0];
  const whole = line.match(/(\d{1,4})\s*(?:DT|TND|د\.?ت)\s*$/i);
  return whole ? parseInt(whole[1], 10) * 1000 : NaN;
}

/** A receipt can carry several donation lines: their totals are added. NaN when any of them cannot be trusted. */
const sumOfLines = (lines: string[]) => lines.reduce((sum, line) => sum + amountOnLine(line), 0);

const TOTAL_LINE = /t\s*o\s*t\s*a\s*l|net\s+a\s+payer/i;

/** The last amount printed on a line, negative for a discount. Null when the line carries no amount. */
function lastAmount(line: string): number | null {
  const m = [...line.matchAll(/(\d{1,4})[.,](\d{3})(?!\d)/g)].pop();
  if (!m) return null;
  const value = parseInt(m[1], 10) * 1000 + parseInt(m[2], 10);
  const discount = line.slice(0, m.index).trimEnd().endsWith("-") || /remise|r[eé]duction/i.test(line);
  return discount ? -value : value;
}

// Under an item sold by weight the till prints a detail such as "0.178kg x 21.000 /kg" (or "2 x 0.550"
// under an item bought twice). It repeats a unit price and is not an item, so it is left out of the sum.
const DETAIL =
  /\d+(?:[.,]\d+)?\s*(?:kg|g|l|cl|ml)\s*[x×*]\s*\d+(?:[.,]\d+)?\s*(?:\/\s*(?:kg|g|l|cl|ml))?|^\s*\d+(?:[.,]\d+)?\s*[x×*]\s*\d+(?:[.,]\d+)?\s*$/i;

/**
 * True when the item lines printed above the total add up to that total. The transcription is then
 * anchored to the receipt's own arithmetic: a line counted twice, skipped, or paired with the wrong
 * amount breaks the sum.
 */
function addsUp(lines: string[], totalField: number | null): boolean {
  const at = lines.findIndex((l) => TOTAL_LINE.test(l));
  if (at < 1) return false;
  const onLine = lastAmount(lines[at]);
  if (onLine !== null && totalField !== null && onLine !== totalField) return false;
  const total = onLine ?? totalField;
  if (!total) return false;
  let sum = 0;
  let items = 0;
  for (let i = at - 1; i >= 0; i--) {
    const text = lines[i].replace(DETAIL, " ");
    if (!/[\p{L}\d]/u.test(text)) continue; // a rule of dashes, or nothing but a weight detail
    const amount = lastAmount(text);
    if (amount === null) break; // the header starts here
    sum += amount;
    items++;
  }
  return items > 0 && sum === total;
}

/**
 * Decides whether a reading can be trusted. The amount has to agree with itself: the value in its own
 * field must equal the sum of the donation lines found in the transcription. An amount that no
 * transcribed line supports is never accepted.
 */
function judge(reading: ReceiptReading | null): Verdict {
  if (!reading) return { kind: "doubt" };
  if (!reading.is_receipt) return { kind: "stop", status: "not_receipt" };

  const lines = strings(reading.lines);
  const printed = lines.filter(isDonationLine);

  if (!reading.has_donation_line) {
    if (printed.length) return { kind: "doubt" };
    return { kind: "stop", status: reading.readable ? "no_line" : "unreadable" };
  }

  const field = typeof reading.donation_amount === "number" ? toMillimes(reading.donation_amount) : NaN;
  const total = typeof reading.total_amount === "number" ? toMillimes(reading.total_amount) : null;

  // The lines the model itself points at. A label this code does not know is accepted only when
  // the line really is in the transcription.
  const transcript = new Set(lines.map(squash));
  const quoted = strings(reading.donation_lines).filter((l) => !NEVER.test(l));
  if (quoted.some((l) => !isDonationLine(l) && !transcript.has(squash(l)))) return { kind: "doubt" };

  const proof = printed.length ? printed : quoted;
  if (!proof.length) return { kind: "doubt" };
  const amount = sumOfLines(proof);
  if (!Number.isFinite(amount)) return { kind: "doubt" };
  if (Number.isFinite(field) && field !== amount) return { kind: "doubt" };
  if (quoted.length && sumOfLines(quoted) !== amount) return { kind: "doubt" };

  if (amount < MIN_MILLIMES || amount > MAX_MILLIMES) return { kind: "doubt" };
  // A gift is added to a purchase: it can never be the whole receipt.
  if (total !== null && total > 0 && amount >= total) return { kind: "doubt" };
  return { kind: "ok", amount, total, reading, anchored: addsUp(lines, total) };
}

// Extra looks at a photo whose readings are not confirmed, in degrees.
const TURNS = [10, -10, 90];

type Round = { verdict: Verdict | null; seen: Verdict[]; answered: number };
// One reading of the photo, with the kind of model that gave it. Null when no model answered.
type Look = Promise<{ family: string; reading: ReceiptReading } | null>;

// The two "lite" models are close relatives and make the same mistakes: they count as one opinion.
const familyOf = (model: string) => (model.includes("lite") ? "lite" : model);

/**
 * Several readings of the same photo run side by side. The round ends as soon as the question is
 * settled: one reading confirmed by the receipt's own arithmetic, or two readings from different
 * model families that found the same amount, or two readings that agree there is nothing to thank.
 * Otherwise it ends when every reading has come back.
 */
function settle(looks: Look[]): Promise<Round> {
  return new Promise((resolve) => {
    const seen: Verdict[] = [];
    const families: string[] = [];
    let pending = looks.length;
    let answered = 0;
    const done = () => {
      if (--pending <= 0) resolve({ verdict: null, seen, answered });
    };
    if (!pending) resolve({ verdict: null, seen, answered });
    for (const look of looks) {
      look.then((got) => {
        if (!got) return done();
        const { family, reading } = got;
        answered++;
        const v = judge(reading);
        const twin = seen.some(
          (o, i) =>
            (v.kind === "ok" && o.kind === "ok" && o.amount === v.amount && families[i] !== family) ||
            (v.kind === "stop" && o.kind === "stop" && o.status === v.status),
        );
        seen.push(v);
        families.push(family);
        if ((v.kind === "ok" && v.anchored) || twin) resolve({ verdict: v, seen, answered });
        else done();
      }, done);
    }
  });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ status: "forbidden" }, 403);

  const ip = clientIp(req);
  // A whole room may share one address (venue Wi-Fi), so the daily ceiling leaves room for that.
  if (!allow(`scan:m:${ip}`, 12, 60_000) || !allow(`scan:d:${ip}`, 300, 86_400_000)) {
    return json({ status: "rate" }, 429);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ status: "unreadable" }, 400);
  }

  // The sample ticket lets judges try the flow. It is labeled demo and never counted.
  if (form.get("sample") === "1") {
    const amount = 5000;
    const total = SEED_MILLIMES + (await totalMillimes());
    return json({
      status: "ok",
      demo: true,
      amount,
      items: pickItems(amount),
      before: total,
      after: total,
      goal: GOAL_MILLIMES,
      donationId: null,
      claim: null,
      ticketNo: "000000",
    });
  }

  const file = form.get("image");
  if (!(file instanceof File)) return json({ status: "unreadable" }, 400);
  if (file.size > MAX_BYTES) return json({ status: "too_large" }, 413);

  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(buf);
  if (!mime) return json({ status: "not_receipt" }, 415);

  if (!geminiConfigured()) return json({ status: "setup" }, 503);

  // The model's answers are checked like any other untrusted input.
  // Every model reads the photo as it is, side by side, so one slow model never holds the donor.
  const t0 = Date.now();
  const models = readModels();
  const stop = new AbortController();
  const straight = models.map((m) => readReceipt(buf, mime, m, stop.signal));
  // A tilted row is the usual cause of a misread. So as soon as one reading sees a gift it cannot
  // prove, the photo is also read turned a little each way and by a quarter turn, without waiting
  // for the slower models.
  let turned = false;
  const wantTurn = new Promise<boolean>((resolve) => {
    let pending = straight.length;
    for (const look of straight) {
      void look.then((reading) => {
        const v = reading ? judge(reading) : null;
        if (v && (v.kind === "doubt" || (v.kind === "ok" && !v.anchored))) {
          turned = true;
          resolve(true);
        } else if (--pending === 0) resolve(false);
      });
    }
  });
  const turnedLooks = TURNS.map(async (degrees, i): Promise<Awaited<Look>> => {
    if (!(await wantTurn)) return null;
    const image = await rotated(buf, degrees);
    if (!image) return null;
    // Each turn is given to one model. A model that is out of quota answers nothing, and at once: the
    // next model is then asked, so the quarter turn (the only look that sets a sideways photo upright)
    // is never lost. A model that is merely slow is not replaced, to keep the wait short.
    for (let k = 0; k < models.length; k++) {
      const model = models[(i + k) % models.length];
      const reading = await readReceipt(image, "image/jpeg", model, stop.signal);
      if (reading) return { family: familyOf(model), reading };
      if (stop.signal.aborted || Date.now() - t0 > 8_000) break;
    }
    return null;
  });
  const straightLooks = models.map((m, i): Look => straight[i].then((reading) => (reading ? { family: familyOf(m), reading } : null)));
  const round = await settle([...straightLooks, ...turnedLooks]);
  stop.abort(); // the readings still running are no longer needed

  // Local testing only: read the photo and report what was found, without recording anything.
  if (process.env.NODE_ENV !== "production" && form.get("dry") === "1") {
    const v = round.verdict;
    // What each model transcribed from the unturned photo, for the readings that have come back.
    const peek = await Promise.all(straight.map((p) => Promise.race([p, Promise.resolve(undefined)])));
    return json({
      dry: true,
      ms: Date.now() - t0,
      turned,
      answered: round.answered,
      result: v ? (v.kind === "ok" ? v.amount : v.kind === "stop" ? v.status : "doubt") : "none",
      proven: v?.kind === "ok" ? v.anchored : null,
      ticket: v?.kind === "ok" ? [v.reading.ticket_number, v.reading.date, v.total] : null,
      seen: round.seen.map((s) => (s.kind === "ok" ? `ok ${s.amount} ${s.anchored ? "proven" : "unproven"}` : s.kind === "stop" ? s.status : "doubt")),
      readings: peek.map((r) =>
        r ? { lines: r.lines, gift: r.donation_lines, amount: r.donation_amount, total: r.total_amount } : r === null ? "no answer" : "pending",
      ),
    });
  }

  // Nobody is thanked unless a reading is confirmed by the arithmetic or two models found the same amount.
  let verdict: Verdict;
  if (round.verdict) verdict = round.verdict;
  else if (round.answered === 0) return json({ status: "error" }, 502);
  else verdict = round.seen.every((v) => v.kind === "stop") ? round.seen[0] : { kind: "doubt" };
  if (verdict.kind === "stop") return json({ status: verdict.status }, 422);
  if (verdict.kind === "doubt") return json({ status: "unreadable" }, 422);
  const { amount, total, reading } = verdict;

  // The fingerprint identifies the receipt itself (number, date, total). It does not depend on the
  // donation amount, so a receipt read differently on a second try is still the same receipt.
  const fp = fingerprint({ ticket: reading.ticket_number, date: reading.date, totalMillimes: total });
  if (!fp) return json({ status: "unreadable" }, 422);

  // Only the amount and the fingerprint are stored. The photo is dropped here.
  const saved = await insertDonation(fp, amount);
  if (!saved.ok) return json({ status: saved.reason === "duplicate" ? "duplicate" : "error" }, saved.reason === "duplicate" ? 409 : 500);

  const items = pickItems(amount);
  // A signed-in donor finds this gift again on any device. Staying anonymous changes nothing else.
  const account = await currentAccount(req);
  if (account) await attachAccount(account.id, saved.id, saved.claim, items);

  const after = SEED_MILLIMES + (await totalMillimes());
  return json({
    status: "ok",
    demo: false,
    amount,
    items,
    before: after - amount,
    after,
    goal: GOAL_MILLIMES,
    donationId: saved.id,
    claim: saved.claim,
    ticketNo: String(parseInt(fp.slice(0, 8), 16) % 1_000_000).padStart(6, "0"),
  });
}
