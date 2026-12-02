import { ALL_ITEMS, type ItemId } from "@/lib/items";
import {
  SESSION_DAYS,
  cleanName,
  currentAccount,
  hashPassword,
  newSessionToken,
  sessionCookie,
  sessionToken,
  validPassword,
  verifyPassword,
} from "@/lib/server/auth";
import {
  accountDonations,
  accountForSignIn,
  attachAccount,
  createAccount,
  createSession,
  deleteAccount,
  deleteSession,
  isPersistent,
} from "@/lib/server/store";
import { allow, clientIp, json, sameOrigin, sha256 } from "@/lib/server/util";

export const runtime = "nodejs";

const MAX_BODY = 12_000; // bytes
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function withCookie(body: unknown, status: number, cookie: string) {
  const res = json(body, status);
  res.headers.append("set-cookie", cookie);
  return res;
}

async function profile(account: { id: string; name: string }) {
  return { status: "ok", name: account.name, donations: await accountDonations(account.id) };
}

/** Gifts scanned on this phone before signing in: each one is linked only if its claim token matches. */
async function attachClaims(accountId: string, raw: unknown) {
  if (!Array.isArray(raw)) return;
  for (const entry of raw.slice(0, 60)) {
    const e = entry as { id?: unknown; claim?: unknown; items?: unknown };
    if (typeof e?.id !== "string" || !UUID_RE.test(e.id)) continue;
    if (typeof e.claim !== "string" || e.claim.length < 10 || e.claim.length > 80) continue;
    const items = Array.isArray(e.items) ? e.items.filter((i): i is ItemId => ALL_ITEMS.includes(i as ItemId)).slice(0, 8) : [];
    await attachAccount(accountId, e.id, e.claim, items);
  }
}

export async function GET(req: Request) {
  if (!allow(`acc:g:${clientIp(req)}`, 60, 60_000)) return json({ status: "rate" }, 429);
  const account = await currentAccount(req);
  if (!account) return json({ status: "anon" });
  return json(await profile(account));
}

export async function POST(req: Request) {
  // The session cookie is SameSite=Lax and every change must also come from this site's own pages.
  if (!sameOrigin(req)) return json({ status: "forbidden" }, 403);
  const ip = clientIp(req);
  if (!allow(`acc:p:${ip}`, 20, 60_000)) return json({ status: "rate" }, 429);
  if (!isPersistent()) return json({ status: "setup" }, 503);

  let body: { action?: unknown; name?: unknown; password?: unknown; claims?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return json({ status: "bad" }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ status: "bad" }, 400);
  }

  if (body.action === "signout") {
    const token = sessionToken(req);
    if (token) await deleteSession(sha256(token));
    return withCookie({ status: "ok" }, 200, sessionCookie(null));
  }

  if (body.action === "delete") {
    const account = await currentAccount(req);
    if (!account) return json({ status: "anon" }, 401);
    if (!(await deleteAccount(account.id))) return json({ status: "error" }, 500);
    return withCookie({ status: "ok" }, 200, sessionCookie(null));
  }

  if (body.action !== "signup" && body.action !== "signin") return json({ status: "bad" }, 400);

  const who = cleanName(body.name);
  if (!who || !validPassword(body.password)) return json({ status: "bad" }, 400);

  let account: { id: string; name: string } | null = null;

  if (body.action === "signup") {
    if (!allow(`acc:new:${ip}`, 6, 3_600_000)) return json({ status: "rate" }, 429);
    const created = await createAccount(who.key, who.name, await hashPassword(body.password));
    if (created === "taken") return json({ status: "taken" }, 409);
    if (!created) return json({ status: "error" }, 500);
    account = { id: created, name: who.name };
  } else {
    // Slows down password guessing, per visitor and per account name.
    if (!allow(`acc:in:${ip}`, 8, 300_000) || !allow(`acc:in:${who.key}`, 10, 900_000)) return json({ status: "rate" }, 429);
    const found = await accountForSignIn(who.key);
    const good = await verifyPassword(body.password, found?.passHash ?? null);
    // One answer for a wrong name and for a wrong password.
    if (!found || !good) return json({ status: "wrong" }, 401);
    account = { id: found.id, name: found.name };
  }

  const token = newSessionToken();
  if (!(await createSession(account.id, sha256(token), SESSION_DAYS))) return json({ status: "error" }, 500);
  await attachClaims(account.id, body.claims);
  return withCookie(await profile(account), 200, sessionCookie(token));
}
