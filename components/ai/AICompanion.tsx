"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, useMotionValue } from "motion/react";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";

type Source = { n: number; title: string; heading: string; source: string };
type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  mode?: "ai" | "quoted";
  error?: boolean;
  feedback?: "up" | "down";
};

const SUGGESTIONS = [
  "What does Mohamed do today?",
  "Walk me through his career",
  "What are his qualifications?",
  "How can I get in touch?",
];

const INTRO =
  "Hi, I'm Mohamed's assistant. Ask me anything about his experience, career or qualifications.";

const uid = () => Math.random().toString(36).slice(2);

export function AICompanion() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"ai" | "quoted" | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const bounds = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dragControls = useDragControls();

  useEffect(() => {
    const mq = matchMedia("(max-width: 640px)");
    const on = () => setIsMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    fetch("/api/chat")
      .then((r) => r.json())
      .then((j) => setMode(j.mode))
      .catch(() => {});
    // The mobile dock (and any other button) can open the assistant with this event
    const openAI = () => setOpen(true);
    addEventListener("open-ai-assistant", openAI);
    return () => {
      mq.removeEventListener("change", on);
      removeEventListener("open-ai-assistant", openAI);
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    // Lock page scroll for the mobile drawer
    if (isMobile) lockScroll();
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", onKey);
      if (isMobile) unlockScroll();
    };
  }, [open, isMobile]);

  async function ask(text: string) {
    const q = text.trim().slice(0, 590);
    if (!q || busy) return;
    const userMsg: Msg = { id: uid(), role: "user", content: q };
    const botId = uid();
    const history = [...messages.filter((m) => !m.error), userMsg];
    setMessages((m) => [...m, userMsg, { id: botId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const patch = (fn: (m: Msg) => Msg) => setMessages((all) => all.map((m) => (m.id === botId ? fn(m) : m)));

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "The assistant is unavailable right now.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.type === "meta") {
            setMode(ev.mode);
            patch((m) => ({ ...m, sources: ev.sources, mode: ev.mode }));
          } else if (ev.type === "delta") patch((m) => ({ ...m, content: m.content + ev.text }));
          else if (ev.type === "error") throw new Error(ev.message);
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      patch((m) => ({ ...m, error: true, content: m.content || (err as Error).message }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function clear() {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
  }

  function feedback(id: string, value: "up" | "down") {
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, feedback: value } : m)));
    const idx = messages.findIndex((m) => m.id === id);
    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value, question: messages[idx - 1]?.content, answer: messages[idx]?.content }),
    }).catch(() => {});
  }

  return (
    <>
      {/* Drag bounds = viewport minus margins */}
      <div ref={bounds} aria-hidden className="pointer-events-none fixed inset-3 z-[70] sm:inset-5" />

      <AnimatePresence>
        {!open && (
          <motion.div
            key="launcher"
            drag
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={bounds}
            dragMomentum={false}
            dragElastic={0.08}
            style={{ x, y, touchAction: "none" }}
            onDragStart={() => (dragged.current = true)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="fixed bottom-8 right-8 z-[75] max-sm:hidden"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="group relative flex items-center"
            >
              <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-white/10 bg-ink/80 px-3 py-1.5 text-[11px] text-sand opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 sm:block">
                Ask Mohamed AI
              </span>
              <button
                type="button"
                aria-label="Open Mohamed AI assistant (drag to move)"
                data-cursor="Ask"
                onPointerDown={(e) => {
                  dragged.current = false;
                  dragControls.start(e);
                }}
                onClick={() => {
                  if (!dragged.current) setOpen(true);
                }}
                className="relative flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16"
              >
                <Orb />
              </button>
              {/* Drag affordance */}
              <span
                aria-hidden
                className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-ink text-[9px] leading-none text-mist"
                title="Drag to move"
              >
                ⠿
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            {isMobile && (
              <motion.div
                key="scrim"
                className="fixed inset-0 z-[79] bg-black/70"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              />
            )}
            <motion.section
              key="panel"
              role="dialog"
              aria-modal={isMobile}
              aria-label="Mohamed AI assistant"
              data-lenis-prevent
              initial={isMobile ? { y: "100%" } : { opacity: 0, y: 24, scale: 0.96 }}
              animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
              exit={isMobile ? { y: "100%" } : { opacity: 0, y: 24, scale: 0.96 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              drag={isMobile ? "y" : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120) setOpen(false);
              }}
              className={`fixed z-[80] flex flex-col overflow-hidden border border-white/10 bg-[#0e0e0f] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] sm:bg-[#0e0e0f]/95 sm:backdrop-blur-2xl ${
                isMobile
                  ? "inset-x-0 bottom-0 h-[88svh] rounded-t-[20px]"
                  : "bottom-6 right-6 h-[min(680px,calc(100vh-48px))] w-[420px] origin-bottom-right rounded-[6px]"
              }`}
            >
              {isMobile && <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-white/20" />}
              <header className="flex shrink-0 items-center gap-3 border-b border-white/[0.07] px-5 py-4">
                <div className="h-9 w-9 shrink-0">
                  <Orb small />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg leading-tight text-ivory">Mohamed AI</p>
                  <p className="truncate text-[11px] text-mist">
                    {mode === "quoted" ? "Answers drawn from his CV and LinkedIn" : "Ask about his career and experience"}
                  </p>
                </div>
                {messages.length > 0 && (
                  <button type="button" onClick={clear} className="rounded-full px-3 py-1.5 text-[11px] text-mist transition-colors hover:bg-white/5 hover:text-ivory">
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-mist transition-colors hover:bg-white/5 hover:text-ivory"
                >
                  ✕
                </button>
              </header>

              <div ref={scroller} className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5" aria-live="polite">
                <Bubble role="assistant">{INTRO}</Bubble>
                
                {messages.length === 0 && (
                  <div>
                    <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-mist">Try asking</p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s, i) => (
                        <motion.button
                          key={s}
                          type="button"
                          onClick={() => ask(s)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + i * 0.03 }}
                          className="rounded-full border border-white/10 px-3 py-1.5 text-left text-[12px] text-sand transition-colors duration-300 hover:border-champagne/60 hover:text-ivory"
                        >
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((m) =>
                  m.role === "user" ? (
                    <Bubble key={m.id} role="user">{m.content}</Bubble>
                  ) : (
                    <div key={m.id}>
                      {m.content ? (
                        <Bubble role="assistant" error={m.error}>
                          <Formatted text={m.content} />
                        </Bubble>
                      ) : (
                        <Typing />
                      )}
                      {!m.error && m.content && m.sources && m.sources.length > 0 && !(busy && m === messages[messages.length - 1]) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 pl-1">
                          <details className="group text-[11px] text-mist">
                            <summary className="cursor-pointer list-none select-none transition-colors hover:text-sand">
                              Sources ({m.sources.length}) <span className="inline-block transition-transform group-open:rotate-90">›</span>
                            </summary>
                            <ol className="mt-2 space-y-1">
                              {m.sources.map((s) => (
                                <li key={s.n}>
                                  <span className="text-champagne">[{s.n}]</span> {s.title} — <span className="italic">{s.source}</span>
                                </li>
                              ))}
                            </ol>
                          </details>
                          <span className="ml-auto flex gap-1">
                            {(["up", "down"] as const).map((v) => (
                              <button
                                key={v}
                                type="button"
                                aria-label={v === "up" ? "Helpful answer" : "Unhelpful answer"}
                                aria-pressed={m.feedback === v}
                                disabled={!!m.feedback}
                                onClick={() => feedback(m.id, v)}
                                className={`rounded px-1.5 py-0.5 text-[12px] transition-colors ${
                                  m.feedback === v ? "text-champagne" : "text-mist hover:text-ivory disabled:opacity-40"
                                }`}
                              >
                                {v === "up" ? "▲" : "▼"}
                              </button>
                            ))}
                          </span>
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(input);
                }}
                className="shrink-0 border-t border-white/[0.07] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
              >
                <div className="flex items-end gap-2 rounded-[4px] border border-white/10 bg-white/[0.03] p-2 focus-within:border-champagne/50">
                  <label htmlFor="ai-input" className="sr-only">Ask a question about Mohamed</label>
                  <textarea
                    id="ai-input"
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, 590))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        ask(input);
                      }
                    }}
                    rows={1}
                    placeholder="Ask about his experience…"
                    className="max-h-28 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] leading-6 text-ivory placeholder:text-mist focus:outline-none sm:text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label="Send question"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-ink transition-all duration-300 hover:bg-champagne disabled:opacity-30"
                  >
                    ↑
                  </button>
                </div>
                <p className="mt-2 px-1 text-[10px] text-mist">Based on Mohamed's CV and LinkedIn. For specifics, contact him directly.</p>
              </form>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function Bubble({ role, children, error }: { role: "user" | "assistant"; children: React.ReactNode; error?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[88%] whitespace-pre-wrap rounded-[14px] px-4 py-3 text-[14px] leading-relaxed ${
          role === "user"
            ? "rounded-br-[4px] bg-ivory text-ink"
            : error
              ? "rounded-bl-[4px] border border-[#e8a090]/30 bg-[#e8a090]/[0.06] text-[#f0c4b8]"
              : "rounded-bl-[4px] border border-white/[0.07] bg-white/[0.035] text-sand"
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
}

/** Minimal formatting: "- " bullets, **bold**, and [n] citation chips. No HTML injection. */
function Formatted({ text }: { text: string }) {
  const inline = (s: string, k: string) =>
    s.split(/(\*\*[^*]+\*\*|\[\d+(?:\s*,\s*\d+)*\])/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={k + i} className="font-semibold text-ivory">{part.slice(2, -2)}</strong>;
      if (/^\[\d+(?:\s*,\s*\d+)*\]$/.test(part))
        return (
          <sup key={k + i} className="ml-0.5 text-[10px] text-champagne">
            [{part.slice(1, -1).replace(/\s+/g, "")}]
          </sup>
        );
      return part;
    });
  // Drop a trailing line that only repeats citations (e.g. "[1] [2] [5]")
  const lines = text.replace(/\n+\s*(\[\d+(?:\s*,\s*\d+)*\]\s*)+$/, "").split("\n");
  return (
    <>
      {lines.map((l, i) =>
        /^\s*[-•]\s+/.test(l) ? (
          <span key={i} className="flex gap-2">
            <span aria-hidden className="mt-[0.7em] h-px w-2.5 shrink-0 bg-champagne/70" />
            <span>{inline(l.replace(/^\s*[-•]\s+/, ""), `l${i}`)}</span>
            {"\n"}
          </span>
        ) : (
          <span key={i}>
            {inline(l, `p${i}`)}
            {i < lines.length - 1 ? "\n" : ""}
          </span>
        ),
      )}
    </>
  );
}

function Typing() {
  return (
    <div className="flex items-center gap-1.5 rounded-[14px] rounded-bl-[4px] border border-white/[0.07] bg-white/[0.035] px-4 py-4 w-fit" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-champagne"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

/** Animated orb identity — layered gradients with a slow rotating sheen. */
function Orb({ small }: { small?: boolean }) {
  return (
    <span className="relative block h-full w-full">
      {!small && <span className="absolute -inset-2 rounded-full bg-champagne/20 blur-xl" />}
      <span className="absolute inset-0 overflow-hidden rounded-full border border-champagne/50 bg-[radial-gradient(circle_at_35%_30%,#f6e6c4_0%,#cdb07a_28%,#7b5c33_62%,#1a1610_100%)] shadow-[inset_0_-6px_14px_rgba(0,0,0,0.5)]">
        <motion.span
          className="absolute -inset-1/2 bg-[conic-gradient(from_0deg,transparent,rgba(255,255,255,0.45),transparent_40%)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </span>
      {!small && (
        <span className="absolute inset-0 flex items-center justify-center font-serif text-lg italic text-ink/80">ai</span>
      )}
    </span>
  );
}
