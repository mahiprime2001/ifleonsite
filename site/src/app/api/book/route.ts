import { API_BASE } from "@/lib/content";

/*
 * /api/book — the "Book a call" page (views/BookPage.tsx). GET: the open call times. POST: ask for one.
 * Forwarded to the dashboard (dashboard/src/app/api/public/bookings), which checks and stores it. The
 * visitor's IP is passed along so the dashboard's per-visitor limit applies.
 */

const json = { "Content-Type": "application/json", "Cache-Control": "no-store" };

export async function GET(request: Request) {
  try {
    const res = await fetch(`${API_BASE}/bookings`, { headers: { "X-Forwarded-For": clientIp(request) }, cache: "no-store" });
    return new Response(await res.text(), { status: res.status, headers: json });
  } catch (error) {
    console.error("[book] dashboard unreachable:", error);
    return Response.json({ ok: false, error: "Couldn't load the call times." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 20_000) return Response.json({ ok: false, error: "The note is too long." }, { status: 413 });
  try {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": clientIp(request) },
      body,
      cache: "no-store",
    });
    return new Response(await res.text(), { status: res.status, headers: json });
  } catch (error) {
    console.error("[book] dashboard unreachable:", error);
    return Response.json({ ok: false, error: "Something went wrong. Please try again, or email info@ifleon.com." }, { status: 502 });
  }
}

/* Nginx in front of the site overwrites X-Forwarded-For with the real client IP. */
function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
