import { clientIp, rateLimit, sameOrigin, stripControl } from "@/lib/security";

export const runtime = "nodejs";

/** Records answer feedback to server logs (wire to a database/analytics tool if desired). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  if (!rateLimit(`fb:${clientIp(req)}`, 30).ok) return new Response(null, { status: 429 });
  try {
    const b = await req.json();
    if (b.value !== "up" && b.value !== "down") throw new Error();
    console.info("[feedback]", JSON.stringify({
      value: b.value,
      question: stripControl(String(b.question ?? "")).slice(0, 300),
      answer: stripControl(String(b.answer ?? "")).slice(0, 600),
      at: new Date().toISOString(),
    }));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
}
