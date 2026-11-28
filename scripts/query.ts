/** Inspect retrieval from the command line:  npm run rag:query -- "What ERP systems has he used?" */
import { retrieve } from "../lib/rag/providers";

const q = process.argv.slice(2).join(" ") || "Has Mohamed managed a team?";
retrieve(q, 5).then(({ chunks, mode }) => {
  console.log(`Query: ${q}\nMode: ${mode}\n`);
  chunks.forEach((c, i) =>
    console.log(`[${i + 1}] ${c.score.toFixed(3)}  ${c.title} > ${c.heading}\n    ${c.text.split("\n").slice(1).join(" ").slice(0, 160)}...\n`),
  );
});
