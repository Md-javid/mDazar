import { clientIp, rateLimit, sameOrigin, stripControl } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Contact form delivery via Resend (https://resend.com).
 * Returns { ok: true } ONLY when the provider accepted the email.
 * When RESEND_API_KEY is missing, returns 503 with code "not_configured" so the UI
 * can honestly tell the visitor and offer direct email instead.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  const limit = rateLimit(`contact:${clientIp(req)}`, Number(process.env.CONTACT_RATE_LIMIT) || 5, 10 * 60_000);
  if (!limit.ok) return json({ error: "Too many messages. Please try again later." }, 429);

  let data: { name: string; email: string; company: string; message: string; website: string };
  try {
    const b = await req.json();
    data = {
      name: stripControl(String(b.name ?? "")).slice(0, 100),
      email: stripControl(String(b.email ?? "")).slice(0, 200),
      company: stripControl(String(b.company ?? "")).slice(0, 120),
      message: String(b.message ?? "").trim().slice(0, 4000),
      website: String(b.website ?? ""), // honeypot
    };
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.message.length < 10) errors.message = "Please write a message of at least 10 characters.";
  if (Object.keys(errors).length) return json({ error: "Please check the highlighted fields.", errors }, 422);

  // Honeypot filled → silently drop, but don't claim delivery either.
  if (data.website) return json({ error: "Message rejected." }, 400);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return json(
      { error: "Messages can't be sent from the site right now. Please email azar032@gmail.com directly.", code: "not_configured" },
      503,
    );
  }

  const to = process.env.CONTACT_TO_EMAIL || "azar032@gmail.com";
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `Portfolio enquiry from ${data.name}${data.company ? ` (${data.company})` : ""}`,
        text: `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || "-"}\n\n${data.message}`,
        html: `<p><b>Name:</b> ${esc(data.name)}<br/><b>Email:</b> ${esc(data.email)}<br/><b>Company:</b> ${esc(data.company || "-")}</p><p style="white-space:pre-wrap">${esc(data.message)}</p>`,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text());
      return json({ error: "The message couldn't be delivered. Please email azar032@gmail.com directly." }, 502);
    }
    return json({ ok: true }, 200);
  } catch (err) {
    console.error("[contact] delivery failed:", (err as Error).message);
    return json({ error: "The message couldn't be delivered. Please email azar032@gmail.com directly." }, 502);
  }
}
