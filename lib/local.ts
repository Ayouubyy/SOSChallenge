// What the phone remembers when the donor stays anonymous. Nothing here leaves the device.
import type { ItemId } from "./items";

// "claim" proves this phone scanned the receipt: it is what lets the gift join a family or an account later.
export type LocalDonation = { id: string; amount: number; items: ItemId[]; at: string; claim?: string };

const K_DONATIONS = "tdm:donations";
const K_FAMILY = "tdm:family";
const K_GAIN = "tdm:lastGain";

export const FAMILY_RE = /^[A-HJ-NP-Z2-9]{6}$/;

function read<T>(key: string, fallback: T, store: Storage | undefined): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const ls = () => (typeof window === "undefined" ? undefined : window.localStorage);
const ss = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

export function getDonations(): LocalDonation[] {
  const list = read<LocalDonation[]>(K_DONATIONS, [], ls());
  return Array.isArray(list) ? list : [];
}

export function addDonation(d: LocalDonation) {
  const list = getDonations().filter((x) => x.id !== d.id);
  list.push(d);
  try {
    ls()?.setItem(K_DONATIONS, JSON.stringify(list.slice(-200)));
  } catch {}
}

export function getFamily(): string | null {
  const code = read<string | null>(K_FAMILY, null, ls());
  return code && FAMILY_RE.test(code) ? code : null;
}

export function setFamily(code: string | null) {
  try {
    if (code) ls()?.setItem(K_FAMILY, JSON.stringify(code));
    else ls()?.removeItem(K_FAMILY);
  } catch {}
}

export type Gain = { before: number; after: number; goal: number };

export function setLastGain(g: Gain) {
  try {
    ss()?.setItem(K_GAIN, JSON.stringify(g));
  } catch {}
}

/** Read once: the bus page plays the rise a single time. */
export function takeLastGain(): Gain | null {
  const g = read<Gain | null>(K_GAIN, null, ss());
  try {
    ss()?.removeItem(K_GAIN);
  } catch {}
  return g;
}
