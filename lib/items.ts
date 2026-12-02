// Shared between the server and the browser. No secrets here.

export type ItemId = "pencil" | "pen" | "pencilcase" | "notebook" | "book" | "backpack" | "bus";

export const SMALL_ITEMS: ItemId[] = ["pencil", "pen", "pencilcase", "notebook", "book"];
export const ALL_ITEMS: ItemId[] = [...SMALL_ITEMS, "backpack", "bus"];

// DEMO VALUES: invented for the prototype, shown with a "démo" chip in the UI.
export const GOAL_MILLIMES = 5_000_000; // 5 000 DT
export const SEED_MILLIMES = 3_100_000; // starting level so the bus is not empty
export const MILESTONES: { pct: number; item: ItemId; key: "ms_pen" | "ms_notebook" | "ms_book" | "ms_bus" }[] = [
  { pct: 25, item: "pen", key: "ms_pen" },
  { pct: 50, item: "notebook", key: "ms_notebook" },
  { pct: 75, item: "book", key: "ms_book" },
  { pct: 100, item: "bus", key: "ms_bus" },
];

export type Tier = 1 | 2 | 3;

/** Amounts are integers in millimes (1 DT = 1000). */
export function tierOf(millimes: number): Tier {
  if (millimes < 5000) return 1;
  if (millimes < 10000) return 2;
  return 3;
}

/**
 * 1 to 4.999 DT: one random small item.
 * 5 to 9.999 DT: a backpack or the bus.
 * 10 to 19.999 DT: backpack + 2 small items.
 * 20 DT and up: the full set + the bus.
 */
export function pickItems(millimes: number, rnd: () => number = Math.random): ItemId[] {
  if (millimes < 5000) return [SMALL_ITEMS[Math.floor(rnd() * SMALL_ITEMS.length)]];
  if (millimes < 10000) return [rnd() < 0.5 ? "backpack" : "bus"];
  if (millimes < 20000) {
    const pool = [...SMALL_ITEMS];
    const a = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    const b = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    return ["backpack", a, b];
  }
  return [...ALL_ITEMS];
}

export function formatDT(millimes: number): string {
  return (millimes / 1000).toFixed(3);
}

/** Collective percentage, 0 to 100, two decimals. */
export function pctOf(totalMillimes: number, goal: number = GOAL_MILLIMES): number {
  const p = (totalMillimes / goal) * 100;
  return Math.max(0, Math.min(100, Math.round(p * 100) / 100));
}
