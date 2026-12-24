import { API_BASE } from "@/lib/content";

/*
 * /api/private-chat — the owner's private assistant (/my-assistant). Forwarded to the dashboard,
 * which checks the secret code and the pass (dashboard/src/app/api/public/private-chat). The
 * visitor's IP and browser are passed along for the wrong-code limits and the unlock alert.
 */

const UNAVAILABLE = { ok: false, error: "The assistant isn't reachable right now. Please try again in a minute." };

export async function GET(request: Request) {
  try {
    const res = await fetch(`${API_BASE}/private-chat`, { headers: { "X-Forwarded-For": clientIp(request) }, cache: "no-store" });
    return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ enabled: false }, { headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  const voice = body.startsWith('{"action":"voice"');
  if (body.length > (voice ? 910_000 : 20_000)) return Response.json({ ok: false, error: "That's too long." }, { status: 413 });
  try {
    const res = await fetch(`${API_BASE}/private-chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": clientIp(request),
        "X-Visitor-Agent": (request.headers.get("user-agent") ?? "").slice(0, 200),
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(voice || body.startsWith('{"action":"speak"') ? 90_000 : 75_000),
    });
    if (res.ok && res.headers.get("content-type")?.startsWith("application/octet-stream") && res.body) {
      return new Response(res.body, {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Sample-Rate": res.headers.get("x-sample-rate") ?? "24000",
          "Cache-Control": "no-store",
          "X-Accel-Buffering": "no",
        },
      });
    }
    return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[private-chat] dashboard unreachable:", error);
    return Response.json(UNAVAILABLE, { status: 502 });
  }
}

/* Nginx in front of the site overwrites X-Forwarded-For with the real client IP. */
function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
