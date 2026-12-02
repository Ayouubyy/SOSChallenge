import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomFamilyCode, randomToken, sha256 } from "./util";

// Server only. The tables are closed to every key (row level security, no policy).
// The server talks to the database through a handful of functions, and each call carries
// DB_GATE_SECRET, which exists only in the server's environment. See supabase/schema.sql.
// Without Supabase configured it falls back to memory, so local development still works.

let client: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY;
  client =
    url && key && process.env.DB_GATE_SECRET
      ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
      : null;
  return client;
}

const gate = () => process.env.DB_GATE_SECRET || "";

export const isPersistent = () => db() !== null;

type MemDonation = { id: string; amount: number; claimHash: string; family: string | null };
const mem = {
  byFingerprint: new Map<string, MemDonation>(),
  families: new Set<string>(),
};

export type InsertResult =
  | { ok: true; id: string; claim: string }
  | { ok: false; reason: "duplicate" | "error" };

/** The UNIQUE constraint on fingerprint is what stops a receipt being thanked twice. */
export async function insertDonation(fp: string, amountMillimes: number): Promise<InsertResult> {
  const claim = randomToken();
  const claimHash = sha256(claim);
  const s = db();
  if (!s) {
    if (mem.byFingerprint.has(fp)) return { ok: false, reason: "duplicate" };
    const id = crypto.randomUUID();
    mem.byFingerprint.set(fp, { id, amount: amountMillimes, claimHash, family: null });
    return { ok: true, id, claim };
  }
  const { data, error } = await s.rpc("tdm_redeem", {
    p_gate: gate(),
    p_fingerprint: fp,
    p_amount: amountMillimes,
    p_claim_hash: claimHash,
  });
  if (error) {
    console.error("insertDonation", error.code);
    return { ok: false, reason: "error" };
  }
  // No id back means the fingerprint was already there.
  if (typeof data !== "string" || !data) return { ok: false, reason: "duplicate" };
  return { ok: true, id: data, claim };
}

export async function totalMillimes(): Promise<number> {
  const s = db();
  if (!s) {
    let t = 0;
    for (const d of mem.byFingerprint.values()) t += d.amount;
    return t;
  }
  const { data, error } = await s.rpc("tdm_total", { p_gate: gate() });
  if (error) {
    console.error("totalMillimes", error.code);
    return 0;
  }
  return Number(data) || 0;
}

export async function createFamily(): Promise<string | null> {
  const s = db();
  for (let i = 0; i < 5; i++) {
    const code = randomFamilyCode();
    if (!s) {
      if (mem.families.has(code)) continue;
      mem.families.add(code);
      return code;
    }
    const { data, error } = await s.rpc("tdm_family_create", { p_gate: gate(), p_code: code });
    if (error) {
      console.error("createFamily", error.code);
      return null;
    }
    if (data === true) return code;
  }
  return null;
}

export async function familyExists(code: string): Promise<boolean> {
  const s = db();
  if (!s) return mem.families.has(code);
  const { data, error } = await s.rpc("tdm_family_exists", { p_gate: gate(), p_code: code });
  return !error && data === true;
}

/** Only the phone that scanned the receipt holds the claim token for it. */
export async function attachFamily(donationId: string, claim: string, code: string): Promise<boolean> {
  const claimHash = sha256(claim);
  const s = db();
  if (!s) {
    for (const d of mem.byFingerprint.values()) {
      if (d.id === donationId && d.claimHash === claimHash) {
        d.family = code;
        return true;
      }
    }
    return false;
  }
  const { data, error } = await s.rpc("tdm_family_attach", {
    p_gate: gate(),
    p_id: donationId,
    p_claim_hash: claimHash,
    p_code: code,
  });
  if (error) {
    console.error("attachFamily", error.code);
    return false;
  }
  return data === true;
}

export async function familyTotal(code: string): Promise<{ total: number; count: number }> {
  const s = db();
  if (!s) {
    let total = 0;
    let count = 0;
    for (const d of mem.byFingerprint.values()) {
      if (d.family === code) {
        total += d.amount;
        count++;
      }
    }
    return { total, count };
  }
  const { data, error } = await s.rpc("tdm_family_total", { p_gate: gate(), p_code: code });
  if (error || !data) return { total: 0, count: 0 };
  const row = Array.isArray(data) ? data[0] : data;
  return { total: Number(row?.total) || 0, count: Number(row?.tickets) || 0 };
}

// ---- Optional accounts (need the database: there is no in-memory fallback) ----

export type AccountDonation = { id: string; amount: number; items: string[]; at: string };

async function call<T>(fn: string, args: Record<string, unknown>): Promise<{ ok: boolean; data: T | null }> {
  const s = db();
  if (!s) return { ok: false, data: null };
  const { data, error } = await s.rpc(fn, { p_gate: gate(), ...args });
  if (error) {
    console.error(fn, error.code);
    return { ok: false, data: null };
  }
  return { ok: true, data: data as T };
}

const firstRow = <T>(data: T[] | T | null): T | null => (Array.isArray(data) ? (data[0] ?? null) : data);

/** Returns the new account id, "taken" when the name exists, or null on failure. */
export async function createAccount(key: string, name: string, passHash: string): Promise<string | "taken" | null> {
  const r = await call<string>("tdm_account_create", { p_key: key, p_name: name, p_hash: passHash });
  if (!r.ok) return null;
  return typeof r.data === "string" && r.data ? r.data : "taken";
}

export async function accountForSignIn(key: string): Promise<{ id: string; name: string; passHash: string } | null> {
  const r = await call<{ id: string; display_name: string; pass_hash: string }[]>("tdm_account_auth", { p_key: key });
  const row = firstRow(r.data);
  return row ? { id: row.id, name: row.display_name, passHash: row.pass_hash } : null;
}

export async function createSession(accountId: string, tokenHash: string, days: number): Promise<boolean> {
  return (await call("tdm_session_create", { p_account: accountId, p_token_hash: tokenHash, p_days: days })).ok;
}

export async function accountBySession(tokenHash: string): Promise<{ id: string; name: string } | null> {
  const r = await call<{ id: string; display_name: string }[]>("tdm_session_account", { p_token_hash: tokenHash });
  const row = firstRow(r.data);
  return row ? { id: row.id, name: row.display_name } : null;
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await call("tdm_session_delete", { p_token_hash: tokenHash });
}

/** Links a gift to an account. Only the phone that scanned the receipt holds the claim token for it. */
export async function attachAccount(accountId: string, donationId: string, claim: string, items: string[]): Promise<boolean> {
  const r = await call<boolean>("tdm_account_attach", {
    p_account: accountId,
    p_id: donationId,
    p_claim_hash: sha256(claim),
    p_items: items.join(",").slice(0, 120) || null,
  });
  return r.data === true;
}

export async function accountDonations(accountId: string): Promise<AccountDonation[]> {
  const r = await call<{ id: string; amount_millimes: number; items: string | null; created_at: string }[]>(
    "tdm_account_donations",
    { p_account: accountId },
  );
  return (Array.isArray(r.data) ? r.data : []).map((d) => ({
    id: d.id,
    amount: Number(d.amount_millimes) || 0,
    items: (d.items || "").split(",").filter(Boolean),
    at: d.created_at,
  }));
}

export async function deleteAccount(accountId: string): Promise<boolean> {
  return (await call("tdm_account_delete", { p_account: accountId })).ok;
}
