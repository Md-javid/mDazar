import { test } from "node:test";
import assert from "node:assert/strict";
import { getGenerationProvider, streamGeminiAnswer } from "../lib/ai/assistant";

function withEnv(env: Record<string, string | undefined>, fn: () => void | Promise<void>) {
  const keys = ["AI_PROVIDER", "ANTHROPIC_API_KEY", "GEMINI_API_KEY", ...Object.keys(env)];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  for (const k of keys) delete process.env[k];
  Object.assign(process.env, Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined)));
  return Promise.resolve(fn()).finally(() => {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });
}

test("provider selection", async () => {
  await withEnv({}, () => assert.equal(getGenerationProvider(), null));
  await withEnv({ GEMINI_API_KEY: "g" }, () => assert.equal(getGenerationProvider(), "gemini"));
  await withEnv({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" }, () => assert.equal(getGenerationProvider(), "anthropic"));
  await withEnv({ AI_PROVIDER: "gemini", ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" }, () =>
    assert.equal(getGenerationProvider(), "gemini"),
  );
  // forced provider without its key falls back to the configured one
  await withEnv({ AI_PROVIDER: "gemini", ANTHROPIC_API_KEY: "a" }, () => assert.equal(getGenerationProvider(), "anthropic"));
});

test("Gemini SSE stream is parsed into text deltas", async () => {
  const frames = [
    { candidates: [{ content: { parts: [{ text: "His CV describes " }] } }] },
    { candidates: [{ content: { parts: [{ text: "mentoring 20+ storekeepers." }] }, finishReason: "STOP" }] },
  ];
  const body = frames.map((f) => `data: ${JSON.stringify(f)}\r\n\r\n`).join("");
  const realFetch = globalThis.fetch;
  let sent: { url: string; init: RequestInit } | null = null;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, init };
    // split mid-frame to exercise buffering
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(c) {
        c.enqueue(enc.encode(body.slice(0, 40)));
        c.enqueue(enc.encode(body.slice(40)));
        c.close();
      },
    });
    return new Response(stream, { status: 200 });
  }) as typeof fetch;
  try {
    await withEnv({ GEMINI_API_KEY: "test-key" }, async () => {
      let out = "";
      for await (const t of streamGeminiAnswer([{ role: "user", content: "Has he managed a team?" }], [])) out += t;
      assert.equal(out, "His CV describes mentoring 20+ storekeepers.");
      assert.match(sent!.url, /:streamGenerateContent\?alt=sse$/);
      const payload = JSON.parse(String(sent!.init.body));
      assert.ok(payload.systemInstruction.parts[0].text.includes("Mohamed AI"));
      assert.equal(payload.contents.at(-1).role, "user");
      assert.equal((sent!.init.headers as Record<string, string>)["x-goog-api-key"], "test-key");
    });
  } finally {
    globalThis.fetch = realFetch;
  }
});
