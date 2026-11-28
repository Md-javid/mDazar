/**
 * RAG core — pure, dependency-free functions:
 *   ingestion (frontmatter parse + cleaning) → chunking → BM25 keyword index.
 * Used both by the API route at runtime and by scripts/ingest.ts.
 */

export type SourceDoc = { id: string; title: string; source: string; body: string };
export type Chunk = { id: string; docId: string; title: string; source: string; heading: string; text: string };
export type ScoredChunk = Chunk & { score: number };

/** Parse simple YAML-ish frontmatter (`key: value` lines between --- fences). */
export function parseDocument(id: string, raw: string): SourceDoc {
  const text = raw.replace(/\r\n/g, "\n").replace(/^﻿/, "");
  let meta: Record<string, string> = {};
  let body = text;
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (m) {
    meta = Object.fromEntries(
      m[1]
        .split("\n")
        .map((l) => l.match(/^([\w-]+):\s*(.*)$/))
        .filter((x): x is RegExpMatchArray => !!x)
        .map((x) => [x[1], x[2].trim()]),
    );
    body = text.slice(m[0].length);
  }
  return { id, title: meta.title || id, source: meta.source || "Knowledge base", body: cleanText(body) };
}

export function cleanText(s: string): string {
  return s
    .replace(/[   ]/g, " ")
    .replace(/[●•]/g, "-")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Heading-aware chunking: split on markdown headings, then pack paragraphs/bullets
 * into chunks of ~maxChars with a small overlap. Each chunk keeps its heading as context.
 */
export function chunkDocument(doc: SourceDoc, maxChars = 900, overlap = 1): Chunk[] {
  const sections: { heading: string; lines: string[] }[] = [];
  let current = { heading: doc.title, lines: [] as string[] };
  for (const line of doc.body.split("\n")) {
    const h = line.match(/^#{1,6}\s+(.*)$/);
    if (h) {
      if (current.lines.some((l) => l.trim())) sections.push(current);
      current = { heading: h[1].trim(), lines: [] };
    } else if (line.trim()) current.lines.push(line.trim());
  }
  if (current.lines.length) sections.push(current);

  const chunks: Chunk[] = [];
  for (const sec of sections) {
    let buf: string[] = [];
    const flush = () => {
      if (!buf.length) return;
      chunks.push({
        id: `${doc.id}#${chunks.length}`,
        docId: doc.id,
        title: doc.title,
        source: doc.source,
        heading: sec.heading,
        text: `${sec.heading}\n${buf.join("\n")}`,
      });
    };
    for (const line of sec.lines) {
      if (buf.join("\n").length + line.length > maxChars && buf.length) {
        flush();
        buf = buf.slice(-overlap);
      }
      buf.push(line);
    }
    flush();
  }
  return chunks;
}

const STOP = new Set(
  "a an and are as at be by for from has have he him his i in is it its of on or that the this to was were what which who will with does did do how can tell me about mohamed mohamed's azarudeen any has hes he's work worked working know experience give list please hold held walk through get".split(
    " ",
  ),
);

export function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9+\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

/** Tiny suffix stemmer — enough to match "negotiations"/"negotiate", "suppliers"/"supplier". */
function stem(t: string): string {
  if (t.length <= 4) return t;
  return t.replace(/(ations|ation|ings|ing|ies|ers|er|ed|es|s)$/, (m) => (m === "ies" ? "y" : ""));
}

const SYNONYMS: Record<string, string[]> = {
  erp: ["sap", "ariba", "tally", "dynamic", "busines"],
  team: ["mentor", "storekeeper", "coordinator"],
  qualification: ["certif", "cppm", "cip", "mba", "education"],
  contact: ["email", "phone", "linkedin"],
  job: ["role", "current"],
  location: ["site", "uae"],
  experience: ["role", "responsibilit"],
  today: ["current", "role", "enova"],
  now: ["current", "role", "enova"],
  currently: ["current", "role", "enova"],
  career: ["role", "enova", "clean", "sufa", "bob"],
  journey: ["role", "enova", "clean", "sufa", "bob"],
  background: ["role", "enova", "education"],
  touch: ["contact", "email", "phone", "linkedin"],
  reach: ["contact", "email", "phone", "linkedin"],
};
const STEMMED_SYNONYMS = new Map(Object.entries(SYNONYMS).map(([k, v]) => [stem(k), v.map(stem)]));

/** Query tokens plus domain synonyms (e.g. "team" -> mentor, storekeeper, coordinator). */
export function expandQuery(query: string): string[] {
  return [...new Set(tokenize(query).flatMap((t) => [t, ...(STEMMED_SYNONYMS.get(t) || [])]))];
}

export class BM25Index {
  private docs: { chunk: Chunk; tf: Map<string, number>; len: number }[] = [];
  private df = new Map<string, number>();
  private avgLen = 0;
  constructor(chunks: Chunk[], private k1 = 1.4, private b = 0.7) {
    for (const chunk of chunks) {
      const toks = tokenize(`${chunk.title} ${chunk.text}`);
      const tf = new Map<string, number>();
      toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
      tf.forEach((_, t) => this.df.set(t, (this.df.get(t) || 0) + 1));
      this.docs.push({ chunk, tf, len: toks.length });
    }
    this.avgLen = this.docs.reduce((a, d) => a + d.len, 0) / Math.max(1, this.docs.length);
  }
  search(query: string, k = 5): ScoredChunk[] {
    const terms = expandQuery(query);
    const N = this.docs.length;
    return this.docs
      .map(({ chunk, tf, len }) => {
        let score = 0;
        for (const t of terms) {
          // prefix match so "certif" hits "certified"/"certificate"
          let f = tf.get(t) || 0;
          if (!f && t.length >= 4) tf.forEach((v, key) => key.startsWith(t) && (f += v));
          if (!f) continue;
          const df = this.df.get(t) || 1;
          const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
          score += (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * len) / this.avgLen));
        }
        return { ...chunk, score };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
