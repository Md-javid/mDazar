# Mohamed Azarudeen: executive portfolio and personal AI companion

A single-page portfolio for **Mohamed Azarudeen**, Senior Procurement Specialist at Enova by Veolia (Abu Dhabi). It is built with Next.js 15, TypeScript, Tailwind CSS v4, Motion and Lenis. It includes **Mohamed AI**, a draggable assistant that answers questions about his career using retrieval-augmented generation (RAG).

---

## 1. Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

You don't need any API keys to try it. Without keys:

- the AI companion answers by **quoting the most relevant passages** from the knowledge base (keyword retrieval). No AI model is called. Its header reads "Answers drawn from his CV and LinkedIn".
- the contact form tells visitors that online delivery isn't configured and points them to the email address. It never shows a false success message.

Production build:

```bash
npm run build && npm start
```

---

## 2. Features

**Design and content**
- Dark "Executive Noir" art direction: charcoal surfaces, ivory type, champagne and bronze accents, Cormorant Garamond for display headings and Manrope for interface text.
- Sections: Hero, Introduction, Career Journey (interactive timeline), Expertise (six competency groups), Procurement Across Operations (stylised UAE map), Professional Impact, Certifications & Education, Recommendations carousel, Contact and Footer.
- All content comes from his CVs and LinkedIn. Unverified items are left out or flagged in the text: the "2 billion" savings claim, CIPS Level 4 completion, month-level dates and the University of Madras affiliation.

**Motion**
- Lenis smooth scrolling and smooth anchor navigation.
- Word-by-word heading reveals, staggered section entrances, a portrait mask reveal and hero parallax.
- The career timeline line fills as you scroll. Accordions and tabs animate open and closed.
- Custom cursor: a crisp dot, an eased ring that softly lights up over links and buttons, an ambient glow, and a short silk trail that only shows while moving. It is turned off on touch devices and for reduced motion, and it never blocks clicks or text selection.
- Magnetic buttons, underline hover effects, a scroll progress bar and a short branded loading screen.
- Animations use transforms and opacity only. Reduced-motion settings are respected through `MotionConfig reducedMotion="user"`, a CSS override and Lenis being disabled.

**Mohamed AI companion**
- Desktop: a floating orb you can drag anywhere on screen (the ⠿ handle shows it can move); clicking it opens a chat panel. Mobile: the raised **Ask** button in the bottom dock opens a drawer you can swipe down to close.
- Four plain-language suggested questions, chat history for the current session, typing indicator, streamed answers, a clear-conversation button, source citations and thumbs-up/down feedback.
- Answers come from a real RAG pipeline (section 4). They are grounded in the knowledge base and refuse to invent achievements.

**Mobile-first details**
- Full-bleed editorial portrait that fades into the headline, fact chips and thumb-sized buttons.
- Floating glass dock (Journey, Expertise, Ask, Credentials, Contact) that highlights the section in view.
- Specialisations drift in two marquee rows; Expertise becomes swipeable tabs; Impact becomes a snap carousel.

**Engineering**
- SEO metadata, Open Graph image, JSON-LD Person schema, `sitemap.xml`, `robots.txt` and an SVG favicon.
- Accessibility: skip link, real tablist and accordion semantics, keyboard support, visible focus styles, ARIA live regions and a mobile menu dialog.
- Security: API keys are only used on the server, same-origin checks, rate limits per IP, input validation and length limits, a honeypot field, HTML escaping in emails and security headers.

---

## 3. External services and credentials (all optional)

| Purpose | Service | Environment variables |
|---|---|---|
| AI-written answers | Anthropic Claude | `ANTHROPIC_API_KEY`, optional `ANTHROPIC_MODEL` (default `claude-opus-5-5`) |
| AI-written answers (alternative) | Google Gemini | `GEMINI_API_KEY`, optional `GEMINI_MODEL` (default `gemini-3.5-flash`, with automatic fail-over to lighter Flash models when busy); `AI_PROVIDER=gemini` to prefer it when both keys are set |
| Semantic embeddings | OpenAI (or compatible) **or Gemini** | `OPENAI_API_KEY` / `EMBEDDING_MODEL` / `EMBEDDING_BASE_URL`, or `GEMINI_API_KEY` + `GEMINI_EMBEDDING_MODEL`; force with `EMBEDDING_PROVIDER` |
| Vector database | Supabase (Postgres + pgvector) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| Contact form email | Resend | `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` |
| Site URL for SEO | n/a | `NEXT_PUBLIC_SITE_URL` |

Copy `.env.example` to `.env.local` and fill in what you need. **Never put a secret in a variable that starts with `NEXT_PUBLIC_`.**

What the companion does with each combination of keys:

| Keys present | How it retrieves | How it answers |
|---|---|---|
| none | BM25 keyword search | Quotes matching passages |
| `ANTHROPIC_API_KEY` or `GEMINI_API_KEY` | BM25 keyword search | Claude or Gemini writes the answer, streamed, with citations |
| + an embedding key (after `npm run rag:ingest`) | Vector search on `.rag/index.json`, fused with BM25 | Claude / Gemini |
| + `SUPABASE_*` | pgvector search, fused with BM25 | Claude / Gemini |

If vector search fails, it falls back to keyword search. If the AI model fails before answering (bad key, quota), it falls back to quoting the knowledge base, so visitors never see a dead assistant.

**Gemini quick start:** get a key at https://aistudio.google.com/apikey, set `GEMINI_API_KEY` in `.env.local`, then rebuild/restart. The same key also powers embeddings (`npm run rag:ingest`) if no OpenAI key is set.

---

## 4. RAG architecture

```
knowledge-base/*.md ──► parse frontmatter + clean ──► heading-aware chunking (~900 chars, overlap)
                                                             │
                                ┌────────────────────────────┴───────────────────────────┐
                        BM25 keyword index (runtime)                 embeddings (npm run rag:ingest)
                                │                                     ├─► Supabase pgvector (kb_chunks)
                                │                                     └─► .rag/index.json (local)
                                └──────────────► reciprocal-rank fusion ◄─────────────────┘
                                                        │
                       /api/chat: validate → rate-limit → retrieve top 5 → stream NDJSON
                                                        │
                    Claude (grounded system prompt + numbered <context>) ─or─ extractive demo answer
```

| File | What it does |
|---|---|
| `lib/rag/core.ts` | Ingestion, cleaning, chunking, tokenizer and BM25 index. No dependencies. |
| `lib/rag/providers.ts` | Knowledge-base loader, embedding provider, vector stores (Supabase, local JSON) and the retriever. |
| `lib/ai/assistant.ts` | System prompt (grounding rules), Claude streaming, demo-mode extractive answers. |
| `app/api/chat/route.ts` | Chat API: validation, rate limiting, retrieval and the NDJSON stream. |
| `database/schema.sql` | pgvector table, HNSW index and the `match_kb_chunks` function. |
| `scripts/ingest.ts` | Chunks and embeds the knowledge base and upserts it, removing stale chunks. |
| `scripts/query.ts` | Command-line retrieval check. |

### Setting up Supabase (production RAG)
1. Create a Supabase project. Run `database/schema.sql` in its SQL editor.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` in `.env.local`.
3. Run `npm run rag:ingest`. It should print `Embedded N chunks … -> supabase-pgvector`.
4. Check retrieval with `npm run rag:query -- "What ERP systems has he used?"`. It should print `Mode: vector:supabase`.

---

## 5. Updating Mohamed's information

There are two sources of truth. Keep them in step.

1. **What the website shows:** `lib/data/profile.ts`. This holds the career roles, expertise groups, map sites, impact items, education, qualifications, learning and testimonials. Every field is typed. Edit, save and redeploy.
2. **What the AI knows:** `knowledge-base/*.md` (see section 6).

Other things you can change:
- **Portrait:** replace `public/images/portrait.jpg` (`.png`/`.webp` also work) and rebuild.
- **CV:** replace `public/documents/Mohamed-Azarudeen-CV.pdf` and keep the same file name.
- **Map markers:** in `sites.mapped` in `profile.ts`, `x`/`y` are positions in a 600×440 SVG. Sites without a confirmed location go in `sites.unmapped`.

## 6. Adding knowledge to the AI assistant

1. Add or edit a Markdown file in `knowledge-base/` with frontmatter:
   ```md
   ---
   title: Short descriptive title
   source: Where the fact comes from (e.g. "CV 2026", "LinkedIn")
   ---
   # Heading
   Plain factual sentences or bullet points.
   ```
2. Write facts plainly and attribute them to a source. Mark anything uncertain (for example "unverified" or "pursuing"). The assistant is told to respect those labels.
3. Keyword mode picks up changes automatically: in development straight away, in production after a restart. For vector mode, run `npm run rag:ingest` again.
4. Run `npm test` to check that retrieval still answers the standard questions.

---

## 7. Testing

```bash
npm test     # 19 tests: parsing, chunking, retrieval for the suggested questions, quoted answers, credential accuracy, provider selection, Gemini stream parsing
npm run lint # TypeScript type-check
npm run build
```

Manual checks done before handover:
- navigation links, mobile menu and smooth anchors
- dragging the companion and opening it on desktop and on the mobile drawer
- streamed chat in quoted mode
- contact form validation (422) and the honest not-configured response (503)
- CV download returns 200
- robots.txt and sitemap
- no horizontal overflow at 375 px
- no console errors

Testing live Claude/Gemini answers, embeddings and Resend delivery needs your own keys (the Gemini stream parser is covered by a mocked test). Run the same flows after you add them.

---

## 8. Deployment

**Vercel (recommended)**
1. Push the repository to GitHub and import it in Vercel. The framework is detected automatically.
2. Add the environment variables from section 3 and set `NEXT_PUBLIC_SITE_URL` to the production domain.
3. Deploy. The knowledge base is bundled with `/api/chat` through `outputFileTracingIncludes`.
4. For vector RAG on serverless hosting, use **Supabase**. The local `.rag/index.json` only suits a single long-running server.
5. Resend: verify the sending domain, then set `CONTACT_FROM_EMAIL` to an address on that domain.

**Any Node 20+ host:** run `npm ci && npm run build && npm start`, behind a proxy that passes `X-Forwarded-For`, which the rate limiter uses.

**Note:** rate limits are kept in memory for each server instance. For several instances, put Upstash or Redis behind the same `rateLimit()` function in `lib/security.ts`.

---

## 9. Project structure

```
app/                 layout, page, API routes (chat, contact, feedback), sitemap, robots, OG image, icon
components/          Providers (Lenis, motion, loader, progress), Nav, Footer
  sections/          Hero, About, Journey, Expertise, Operations, Impact, Credentials, Testimonials, Contact
  ui/                Cursor, motion primitives (Reveal, SplitHeading, Magnetic)
  ai/                AICompanion (draggable launcher + chat panel)
lib/data/profile.ts  verified content for the website
lib/rag/             RAG core and providers
lib/ai/              prompting and generation
lib/security.ts      rate limiting, origin check, sanitising
knowledge-base/      editable knowledge the AI answers from
database/schema.sql  pgvector schema
scripts/             ingest and query
tests/               RAG tests
public/documents/    downloadable CV
public/images/       put portrait.jpg here
```

## 10. Content accuracy notes
- Experience is shown as "8+ years (as stated)", as in his latest CV and LinkedIn.
- The older CV's "2 billion in one year" savings figure is **not published**. The knowledge base marks it as unverified.
- CIPS Level 4 is shown as **ongoing**.
- Education shows the institutions named in his CV. The University of Madras affiliation listed on LinkedIn appears as a note, not as fact.
- Map sites are described as "associated with his procurement operations", never as clients or projects he owns.
- Recommendations are attributed excerpts transcribed from LinkedIn.
