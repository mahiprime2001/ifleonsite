import { API_BASE } from "@/lib/content";

/*
 * /api/chat — the chat bot (components/ChatWidget.tsx). Forwarded to the dashboard, which keeps the
 * chat, asks the AI and applies the limits (dashboard/src/app/api/public/chat). The visitor's IP is
 * passed along so the per-visitor limit applies.
 */

const UNAVAILABLE = { ok: false, error: "The chat isn't available right now. Please use the contact form, or email info@ifleon.com." };

export async function GET(request: Request) {
  try {
    const res = await fetch(`${API_BASE}/chat`, { headers: { "X-Forwarded-For": clientIp(request) }, cache: "no-store" });
    return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ enabled: false }, { headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 8_000) return Response.json({ ok: false, error: "That's too long." }, { status: 413 });
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": clientIp(request) },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
    return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[chat] dashboard unreachable:", error);
    return Response.json(UNAVAILABLE, { status: 502 });
  }
}

/* Nginx in front of the site overwrites X-Forwarded-For with the real client IP. */
function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
