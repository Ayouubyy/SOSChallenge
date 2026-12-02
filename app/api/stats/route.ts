import { GOAL_MILLIMES, SEED_MILLIMES } from "@/lib/items";
import { isPersistent, totalMillimes } from "@/lib/server/store";
import { json } from "@/lib/server/util";

export const runtime = "nodejs";

export async function GET() {
  const total = SEED_MILLIMES + (await totalMillimes());
  return json({ total, goal: GOAL_MILLIMES, persistent: isPersistent() });
}
