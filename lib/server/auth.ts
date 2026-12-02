// Server only. Optional accounts: a chosen name and a password. No email, no phone number.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { accountBySession } from "./store";
import { sha256 } from "./util";

export const SESSION_DAYS = 30;
const COOKIE = "tdm_session";
const KEY_LENGTH = 64;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Passwords are never stored: only a salted scrypt hash, with its own random salt. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

// Checked when the name does not exist, so a wrong name takes as long as a wrong password.
const DUMMY = "scrypt$AAAAAAAAAAAAAAAAAAAAAA$" + "A".repeat(86);

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const [scheme, saltText, keyText] = (stored || DUMMY).split("$");
  if (scheme !== "scrypt" || !saltText || !keyText) return false;
  const expected = Buffer.from(keyText, "base64url");
  const actual = await derive(password, Buffer.from(saltText, "base64url"));
  return stored !== null && expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Letters of any alphabet, digits, spaces, dot, dash, underscore. 3 to 24 characters. */
export function cleanName(raw: unknown): { name: string; key: string } | null {
  if (typeof raw !== "string") return null;
  const name = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
  if (name.length < 3 || name.length > 24) return null;
  if (!/^[\p{L}\p{N} ._-]+$/u.test(name)) return null;
  return { name, key: name.toLowerCase() };
}

export const validPassword = (raw: unknown): raw is string => typeof raw === "string" && raw.length >= 8 && raw.length <= 72;

export const newSessionToken = () => randomBytes(32).toString("base64url");

/** The cookie is not readable by scripts, is sent only to this site, and only over HTTPS once deployed. */
export function sessionCookie(token: string | null): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const life = token ? SESSION_DAYS * 86_400 : 0;
  return `${COOKIE}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${life}${secure}`;
}

export function sessionToken(req: Request): string | null {
  const header = req.headers.get("cookie") || "";
  const match = header.match(/(?:^|;\s*)tdm_session=([A-Za-z0-9_-]{20,100})/);
  return match ? match[1] : null;
}

/** The account behind this request's session cookie, or null. Only the hash of the token is looked up. */
export async function currentAccount(req: Request): Promise<{ id: string; name: string } | null> {
  const token = sessionToken(req);
  return token ? accountBySession(sha256(token)) : null;
}
