import { retrieve } from "@/lib/rag/providers";
import { extractiveAnswer, getGenerationProvider, streamAnswer, type ChatMessage } from "@/lib/ai/assistant";
import { clientIp, rateLimit, sameOrigin, stripControl } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

function json(body: unknown, status: number, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...extra } });
}

/** GET → reports whether answers are model-written or quoted from the profile (no secrets). */
export async function GET() {
  return json({ mode: getGenerationProvider() ? "ai" : "quoted" }, 200);
}

/**
 * POST { messages: [{ role, content }] }
 * Streams NDJSON lines:
 *   {"type":"meta","mode":"ai"|"quoted","retrieval":"...","sources":[...]}
 *   {"type":"delta","text":"..."}  (repeated)
 *   {"type":"done"} | {"type":"error","message":"..."}
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, 403);

  const limit = rateLimit(`chat:${clientIp(req)}`, Number(process.env.CHAT_RATE_LIMIT) || 20);
  if (!limit.ok) {
    return json({ error: `You're sending messages quickly — please wait ${limit.retryAfter}s.` }, 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }

  let messages: ChatMessage[];
  try {
    const body = await req.json();
    if (!Array.isArray(body?.messages) || body.messages.length === 0) throw new Error();
    messages = body.messages.slice(-MAX_MESSAGES).map((m: { role: unknown; content: unknown }) => {
      if ((m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") throw new Error();
      return { role: m.role, content: stripControl(m.content).slice(0, m.role === "user" ? MAX_CHARS : 4000) };
    });
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  // Conversation must start with a user turn and end with a non-empty user turn
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user" || !last.content) return json({ error: "Please enter a question." }, 400);
  if (last.content.length >= MAX_CHARS) return json({ error: `Please keep questions under ${MAX_CHARS} characters.` }, 400);

  // Follow-up questions ("what about before that?") retrieve better with the previous user turn included
  const prevUser = [...messages].reverse().find((m, i) => i > 0 && m.role === "user");
  const query = prevUser && last.content.split(/\s+/).length < 8 ? `${last.content} ${prevUser.content}` : last.content;

  const { chunks, mode: retrieval } = await retrieve(query, 5);
  const provider = getGenerationProvider();
  const sources = chunks.map((c, i) => ({ n: i + 1, title: c.title, heading: c.heading, source: c.source }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: unknown) => controller.enqueue(encoder.encode(JSON.stringify(o) + "\n"));
      let mode: "ai" | "quoted" = provider ? "ai" : "quoted";
      let streamed = false;
      try {
        if (provider) {
          for await (const text of streamAnswer(provider, messages, chunks)) {
            if (!streamed) send({ type: "meta", mode, retrieval, sources });
            streamed = true;
            send({ type: "delta", text });
          }
        }
      } catch (err) {
        console.error(`[chat] ${provider} generation error:`, (err as Error).message);
        if (streamed) {
          send({ type: "error", message: "The answer was interrupted. Please try again in a moment." });
          controller.close();
          return;
        }
      }
      try {
        // No model configured, or the model failed before producing text → quote the profile instead.
        if (!streamed) {
          mode = "quoted";
          send({ type: "meta", mode, retrieval, sources });
          send({ type: "delta", text: extractiveAnswer(last.content, chunks) });
        }
        send({ type: "done" });
      } catch (err) {
        console.error("[chat] error:", (err as Error).message);
        send({ type: "error", message: "The assistant couldn't complete that answer. Please try again in a moment." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
