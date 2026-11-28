import { test } from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "fs";
import path from "path";
import { BM25Index, chunkDocument, parseDocument, type Chunk } from "../lib/rag/core";
import { extractiveAnswer } from "../lib/ai/assistant";

async function chunks(): Promise<Chunk[]> {
  const dir = path.join(process.cwd(), "knowledge-base");
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".md"));
  const docs = await Promise.all(files.map(async (f) => parseDocument(f, await fs.readFile(path.join(dir, f), "utf8"))));
  return docs.flatMap((d) => chunkDocument(d));
}

test("frontmatter is parsed and stripped", () => {
  const d = parseDocument("x", "---\ntitle: T\nsource: S\n---\n# H\nBody text");
  assert.equal(d.title, "T");
  assert.equal(d.source, "S");
  assert.ok(!d.body.includes("---"));
});

test("chunks keep headings and respect size", async () => {
  const c = await chunks();
  assert.ok(c.length >= 15, `got ${c.length}`);
  for (const ch of c) assert.ok(ch.text.length < 1400, ch.id);
});

const cases: [string, RegExp][] = [
  ["Has Mohamed managed a team?", /20 storekeepers/i],
  ["What ERP systems has he worked with?", /SAP Ariba/],
  ["What qualifications does he hold?", /CPPM/],
  ["Which UAE locations has his procurement work covered?", /Reem Mall/],
  ["How can I contact Mohamed?", /azar032@gmail\.com/],
  ["What is his experience in supplier negotiations?", /negotiat/i],
  ["What is his current role?", /Senior Procurement Specialist/],
  ["What is his experience in facilities management?", /hard, soft and specialised/i],
  // the four suggestions shown in the assistant
  ["What does Mohamed do today?", /Senior Procurement Specialist|Enova/],
  ["Walk me through his career", /Clean & Hygiene|Enova/],
  ["What are his qualifications?", /CPPM/],
  ["How can I get in touch?", /azar032@gmail.com/],
];

for (const [q, expected] of cases) {
  test(`retrieval: ${q}`, async () => {
    const top = new BM25Index(await chunks()).search(q, 3);
    assert.ok(top.length > 0);
    assert.match(top.map((t) => t.text).join("\n"), expected);
  });
}

test("demo answer is extractive and cites sources", async () => {
  const q = "Has Mohamed managed a team?";
  const top = new BM25Index(await chunks()).search(q, 5);
  const a = extractiveAnswer(q, top);
  assert.match(a, /\[\d\]/);
  assert.match(a, /20 storekeepers/i);
});

test("no retrieved context yields an honest not-found answer", () => {
  assert.match(extractiveAnswer("x", []), /couldn't find/);
});

test("CIPS Level 4 is documented as ongoing, never completed", async () => {
  const text = (await chunks()).map((c) => c.text).join("\n");
  assert.match(text, /CIPS Level 4 — currently pursuing/);
});
