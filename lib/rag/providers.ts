import { promises as fs } from "fs";
import path from "path";
import { BM25Index, chunkDocument, cosine, parseDocument, type Chunk, type ScoredChunk } from "./core";

/* ───────────────────────── Knowledge base loading ───────────────────────── */

const KB_DIR = path.join(process.cwd(), "knowledge-base");
const LOCAL_INDEX = path.join(process.cwd(), ".rag", "index.json");

export async function loadChunks(): Promise<Chunk[]> {
  const files = (await fs.readdir(KB_DIR)).filter((f) => /\.(md|txt)$/i.test(f)).sort();
  const docs = await Promise.all(
    files.map(async (f) => parseDocument(f.replace(/\.\w+$/, ""), await fs.readFile(path.join(KB_DIR, f), "utf8"))),
  );
  return docs.flatMap((d) => chunkDocument(d));
}

/* ───────────────────────── Embedding provider ───────────────────────── */

export type EmbedKind = "query" | "document";

export interface EmbeddingProvider {
  name: string;
  embed(texts: string[], kind?: EmbedKind): Promise<number[][]>;
}

/**
 * Embedding provider selection:
 *  - EMBEDDING_PROVIDER=openai|gemini forces one.
 *  - Otherwise OpenAI if OPENAI_API_KEY is set, else Gemini if GEMINI_API_KEY is set, else none (BM25 only).
 * Both are configured to 1536 dimensions to match database/schema.sql.
 */
export function getEmbeddingProvider(): EmbeddingProvider | null {
  const forced = process.env.EMBEDDING_PROVIDER?.toLowerCase();
  if (forced === "gemini") return geminiEmbeddings();
  if (forced === "openai") return openAIEmbeddings();
  return openAIEmbeddings() ?? geminiEmbeddings();
}

/** Any OpenAI-compatible /embeddings endpoint (OpenAI, gateways, local servers). */
function openAIEmbeddings(): EmbeddingProvider | null {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
  const base = (process.env.EMBEDDING_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  return {
    name: `openai:${model}`,
    async embed(texts) {
      const res = await fetch(`${base}/embeddings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, input: texts }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Embedding request failed (${res.status})`);
      const json = (await res.json()) as { data: { embedding: number[]; index: number }[] };
      return json.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
    },
  };
}

/**
 * Google Gemini embeddings (embedContent), reduced to 1536 dimensions to match the schema.
 * Documents and questions are tagged with their task type, which Gemini uses to improve retrieval.
 */
function geminiEmbeddings(): EmbeddingProvider | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
  const one = async (text: string, kind: EmbedKind, attempt = 0): Promise<number[]> => {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        model: `models/${model}`,
        content: { parts: [{ text }] },
        taskType: kind === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT",
        outputDimensionality: 1536,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      return one(text, kind, attempt + 1);
    }
    if (!res.ok) throw new Error(`Gemini embedding request failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
    const json = (await res.json()) as { embedding: { values: number[] } };
    return json.embedding.values;
  };
  return {
    name: `gemini:${model}`,
    async embed(texts, kind = "document") {
      const out: number[][] = [];
      for (let i = 0; i < texts.length; i += 5) {
        out.push(...(await Promise.all(texts.slice(i, i + 5).map((t) => one(t, kind)))));
      }
      return out;
    },
  };
}

/* ───────────────────────── Vector stores ───────────────────────── */

export interface VectorStore {
  name: string;
  upsert(rows: { chunk: Chunk; embedding: number[] }[]): Promise<void>;
  query(embedding: number[], k: number): Promise<ScoredChunk[]>;
}

/** Supabase Postgres + pgvector, via PostgREST (see database/schema.sql). */
export function getSupabaseStore(): VectorStore | null {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  return {
    name: "supabase-pgvector",
    async upsert(rows) {
      const res = await fetch(`${url}/rest/v1/kb_chunks?on_conflict=id`, {
        method: "POST",
        headers: { ...headers, Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(
          rows.map(({ chunk, embedding }) => ({
            id: chunk.id,
            doc_id: chunk.docId,
            title: chunk.title,
            source: chunk.source,
            heading: chunk.heading,
            content: chunk.text,
            embedding,
          })),
        ),
      });
      if (!res.ok) throw new Error(`Supabase upsert failed (${res.status}): ${await res.text()}`);
    },
    async query(embedding, k) {
      const res = await fetch(`${url}/rest/v1/rpc/match_kb_chunks`, {
        method: "POST",
        headers,
        body: JSON.stringify({ query_embedding: embedding, match_count: k }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`Supabase query failed (${res.status})`);
      const rows = (await res.json()) as {
        id: string; doc_id: string; title: string; source: string; heading: string; content: string; similarity: number;
      }[];
      return rows.map((r) => ({
        id: r.id, docId: r.doc_id, title: r.title, source: r.source, heading: r.heading, text: r.content, score: r.similarity,
      }));
    },
  };
}

/** Local JSON vector index produced by `npm run rag:ingest` (good for single-server deployments). */
export function getLocalStore(): VectorStore {
  let cache: { chunk: Chunk; embedding: number[] }[] | null = null;
  return {
    name: "local-json",
    async upsert(rows) {
      await fs.mkdir(path.dirname(LOCAL_INDEX), { recursive: true });
      await fs.writeFile(LOCAL_INDEX, JSON.stringify(rows));
      cache = rows;
    },
    async query(embedding, k) {
      if (!cache) cache = JSON.parse(await fs.readFile(LOCAL_INDEX, "utf8"));
      return cache!
        .map(({ chunk, embedding: e }) => ({ ...chunk, score: cosine(embedding, e) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
    },
  };
}

async function hasLocalIndex() {
  try {
    await fs.access(LOCAL_INDEX);
    return true;
  } catch {
    return false;
  }
}

/* ───────────────────────── Retriever ───────────────────────── */

export type RetrievalMode = "vector:supabase" | "vector:local" | "keyword:bm25";

let bm25: Promise<BM25Index> | null = null;
function getBM25() {
  if (!bm25 || process.env.NODE_ENV !== "production") bm25 = loadChunks().then((c) => new BM25Index(c));
  return bm25;
}

/**
 * Retrieve the most relevant chunks. Uses semantic vector search when an embedding
 * provider + store are configured, and always blends in BM25 keyword hits so exact
 * terms (e.g. "SAP Ariba", "CIPS") are never missed. Falls back to BM25 alone on any error.
 */
export async function retrieve(query: string, k = 5): Promise<{ chunks: ScoredChunk[]; mode: RetrievalMode }> {
  const keyword = (await getBM25()).search(query, k);
  const embedder = getEmbeddingProvider();
  if (embedder) {
    const store = getSupabaseStore() ?? ((await hasLocalIndex()) ? getLocalStore() : null);
    if (store) {
      try {
        const [qe] = await embedder.embed([query], "query");
        const semantic = await store.query(qe, k);
        // Reciprocal-rank fusion of semantic + keyword results
        const fused = new Map<string, ScoredChunk>();
        [semantic, keyword].forEach((list) =>
          list.forEach((c, rank) => {
            const prev = fused.get(c.id);
            const s = 1 / (60 + rank);
            fused.set(c.id, { ...c, score: (prev?.score || 0) + s });
          }),
        );
        return {
          chunks: [...fused.values()].sort((a, b) => b.score - a.score).slice(0, k),
          mode: store.name === "local-json" ? "vector:local" : "vector:supabase",
        };
      } catch (err) {
        console.error("[rag] vector retrieval failed, using keyword fallback:", (err as Error).message);
      }
    }
  }
  return { chunks: keyword, mode: "keyword:bm25" };
}
