/**
 * RAG ingestion: knowledge-base/*.md -> clean -> chunk -> embed -> store.
 *   npm run rag:ingest
 * - OPENAI_API_KEY + SUPABASE_*: upserts into Supabase pgvector and removes stale chunks.
 * - OPENAI_API_KEY only: writes .rag/index.json (local vector index).
 * - Neither: prints the chunk report (runtime uses BM25 keyword retrieval).
 */
import { loadChunks, getEmbeddingProvider, getSupabaseStore, getLocalStore } from "../lib/rag/providers";

async function main() {
  const chunks = await loadChunks();
  const docs = new Set(chunks.map((c) => c.docId));
  console.log(`Loaded ${docs.size} documents -> ${chunks.length} chunks`);
  for (const c of chunks) console.log(`  ${c.id.padEnd(32)} ${String(c.text.length).padStart(4)} chars  ${c.heading}`);

  const embedder = getEmbeddingProvider();
  if (!embedder) {
    console.log("\nNo OPENAI_API_KEY set - skipping embeddings. Runtime retrieval will use BM25 keyword search.");
    return;
  }
  const embeddings: number[][] = [];
  for (let i = 0; i < chunks.length; i += 64) {
    embeddings.push(...(await embedder.embed(chunks.slice(i, i + 64).map((c) => `${c.title}\n${c.text}`))));
  }
  const rows = chunks.map((chunk, i) => ({ chunk, embedding: embeddings[i] }));
  const store = getSupabaseStore() ?? getLocalStore();
  await store.upsert(rows);

  if (store.name === "supabase-pgvector") {
    const url = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const ids = rows.map((r) => `"${r.chunk.id}"`).join(",");
    await fetch(`${url}/rest/v1/kb_chunks?id=not.in.(${encodeURIComponent(ids)})`, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
  }
  console.log(`\nEmbedded ${rows.length} chunks with ${embedder.name} -> ${store.name}`);
}

const soft = process.argv.includes("--soft");
main().catch((e) => {
  console.error("[rag:ingest]", (e as Error).message);
  if (soft) {
    console.warn("[rag:ingest] continuing without a vector index; keyword retrieval will be used.");
    process.exit(0);
  }
  process.exit(1);
});
