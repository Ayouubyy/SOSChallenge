import { createHmac, createHash, randomBytes } from "node:crypto";

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function clientIp(req: Request): string {
  // Netlify gives the visitor's address in its own header; other hosts use x-forwarded-for.
  const nf = req.headers.get("x-nf-client-connection-ip");
  const xf = req.headers.get("x-forwarded-for");
  return (nf || xf?.split(",")[0] || req.headers.get("x-real-ip") || "local").trim();
}

/** Browsers send Origin on POST. Refuse requests coming from another site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    // Behind a hosting proxy the public name can arrive in x-forwarded-host instead of host.
    const forwarded = req.headers.get("x-forwarded-host")?.split(",")[0].trim();
    return host === req.headers.get("host") || host === forwarded;
  } catch {
    return false;
  }
}

// Best-effort limiter (per server instance). Enough to slow abuse of the free Gemini quota.
const hits = new Map<string, number[]>();
export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return true;
}

/** Trust the bytes, not the declared type. */
export function sniffImage(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

function secret(): string {
  return process.env.FINGERPRINT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "dev-only-secret";
}

const digits = (s: string | null | undefined) => (s || "").replace(/\D+/g, "");

/** "02/12/2026", "02.12.26", "2026-12-02" and "02/12/2026 / 13:56:24" all give 20261202. */
function dateKey(s: string | null | undefined): string {
  const groups = (s || "").match(/\d+/g) || [];
  if (groups.length < 3) return digits(s);
  const [a = "", b = "", c = ""] = groups;
  const [y, m, d] = a.length === 4 ? [a, b, c] : [c.length === 2 ? `20${c}` : c, b, a];
  return y + m.padStart(2, "0") + d.padStart(2, "0");
}

/**
 * One-way fingerprint of a receipt. The same receipt always gives the same value,
 * whoever scans it, and the value cannot be turned back into the receipt.
 * It is built from what identifies the receipt (its number, its date, its total) and
 * never from the donation amount, so a different reading of the gift cannot pass as a new receipt.
 */
export function fingerprint(parts: {
  ticket?: string | null;
  date?: string | null;
  totalMillimes?: number | null;
}): string | null {
  const ticket = digits(parts.ticket).replace(/^0+/, "");
  const date = dateKey(parts.date);
  const total = parts.totalMillimes ?? 0;
  // Not enough to tell two receipts apart: refuse rather than risk a false match.
  if (!ticket && !(date && total)) return null;
  const base = [ticket, date, total].join("|");
  return createHmac("sha256", secret()).update(base).digest("hex");
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = () => randomBytes(18).toString("base64url");

const FAMILY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function randomFamilyCode(): string {
  const bytes = randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) out += FAMILY_ALPHABET[bytes[i] % FAMILY_ALPHABET.length];
  return out;
}
export const FAMILY_RE = /^[A-HJ-NP-Z2-9]{6}$/;
