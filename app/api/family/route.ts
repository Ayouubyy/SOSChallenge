import { attachFamily, createFamily, familyExists, familyTotal } from "@/lib/server/store";
import { FAMILY_RE, allow, clientIp, json, sameOrigin } from "@/lib/server/util";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  const ip = clientIp(req);
  if (!allow(`fam:g:${ip}`, 30, 60_000)) return json({ status: "rate" }, 429);
  const code = (new URL(req.url).searchParams.get("code") || "").toUpperCase();
  if (!FAMILY_RE.test(code)) return json({ status: "bad" }, 400);
  if (!(await familyExists(code))) return json({ status: "unknown" }, 404);
  return json({ status: "ok", code, ...(await familyTotal(code)) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ status: "forbidden" }, 403);
  const ip = clientIp(req);
  if (!allow(`fam:p:${ip}`, 15, 60_000)) return json({ status: "rate" }, 429);

  let body: { action?: unknown; code?: unknown; donationId?: unknown; claim?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ status: "bad" }, 400);
  }

  if (body.action === "create") {
    if (!allow(`fam:c:${ip}`, 5, 3_600_000)) return json({ status: "rate" }, 429);
    const code = await createFamily();
    return code ? json({ status: "ok", code, total: 0, count: 0 }) : json({ status: "error" }, 500);
  }

  if (body.action === "attach") {
    const code = typeof body.code === "string" ? body.code.toUpperCase().trim() : "";
    const donationId = typeof body.donationId === "string" ? body.donationId : "";
    const claim = typeof body.claim === "string" ? body.claim : "";
    if (!FAMILY_RE.test(code) || !UUID_RE.test(donationId) || claim.length < 10 || claim.length > 64) {
      return json({ status: "bad" }, 400);
    }
    if (!(await familyExists(code))) return json({ status: "unknown" }, 404);
    if (!(await attachFamily(donationId, claim, code))) return json({ status: "forbidden" }, 403);
    return json({ status: "ok", code, ...(await familyTotal(code)) });
  }

  return json({ status: "bad" }, 400);
}
