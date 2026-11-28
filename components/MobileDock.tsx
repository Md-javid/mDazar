"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

/**
 * Mobile-only floating glass dock: quick section links with the AI assistant raised at
 * the centre. Thumb-reachable and highlights the section in view.
 */

type Item = { href: string; label: string; icon: React.ReactNode };

const I = {
  journey: (
    <path d="M4 18c3-6 6-8 8-8s5 2 8-6M4 18h.01M12 10h.01M20 4h.01" strokeLinecap="round" strokeLinejoin="round" />
  ),
  expertise: (
    <path d="M12 3l2.4 5.2L20 9l-4 4 1 6-5-2.8L7 19l1-6-4-4 5.6-.8L12 3z" strokeLinejoin="round" />
  ),
  credentials: (
    <path d="M12 3l8 4-8 4-8-4 8-4zM6 9v5c0 1.7 2.7 3 6 3s6-1.3 6-3V9M20 7v6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  contact: <path d="M4 6h16v12H4zM4 7l8 6 8-6" strokeLinejoin="round" />,
};

const left: Item[] = [
  { href: "#journey", label: "Journey", icon: I.journey },
  { href: "#expertise", label: "Expertise", icon: I.expertise },
];
const right: Item[] = [
  { href: "#credentials", label: "Credentials", icon: I.credentials },
  { href: "#contact", label: "Contact", icon: I.contact },
];

export function MobileDock() {
  const [active, setActive] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 2200);
    const ids = ["#journey", "#expertise", "#operations", "#impact", "#credentials", "#testimonials", "#contact"];
    const map: Record<string, string> = { "#operations": "#expertise", "#impact": "#expertise", "#testimonials": "#credentials" };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(map[`#${e.target.id}`] ?? `#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.querySelector(id);
      if (el) io.observe(el);
    });
    const onTop = () => window.scrollY < 300 && setActive("");
    addEventListener("scroll", onTop, { passive: true });
    return () => {
      clearTimeout(t);
      io.disconnect();
      removeEventListener("scroll", onTop);
    };
  }, []);

  const link = (it: Item) => {
    const on = active === it.href;
    return (
      <a
        key={it.href}
        href={it.href}
        aria-current={on ? "true" : undefined}
        className={`relative flex flex-1 flex-col items-center gap-1 py-2 text-[10px] tracking-wide transition-colors duration-300 ${on ? "text-ivory" : "text-mist"}`}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
          {it.icon}
        </svg>
        {it.label}
        {on && (
          <motion.span layoutId="dock-dot" className="absolute -bottom-0.5 h-[3px] w-[3px] rounded-full bg-champagne" transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
        )}
      </a>
    );
  };

  return (
    <nav
      aria-label="Quick navigation"
      // CSS transition (not a JS animation): it always completes, even if the tab was
      // backgrounded mid-animation, so the dock can never get stuck half off-screen.
      className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[74] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.16,1,.3,1)] sm:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0"
      }`}
    >
      {/* Solid surface (no backdrop-filter): blur over moving content re-renders every frame on phones and shimmers. */}
      <div className="relative flex transform-gpu items-center rounded-[22px] border border-white/10 bg-[#141414]/[0.97] px-2 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.9)]">
        {left.map(link)}
        <div className="flex w-20 shrink-0 justify-center">
          <button
            type="button"
            onClick={() => dispatchEvent(new Event("open-ai-assistant"))}
            aria-label="Ask Mohamed's AI assistant"
            className="relative -mt-7 flex h-[60px] w-[60px] touch-manipulation items-center justify-center rounded-full transition-transform duration-200 [-webkit-tap-highlight-color:transparent] active:scale-95"
          >
            {/* Static glow + sheen: no infinite animation inside the fixed bar */}
            <span className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(205,176,122,0.35),transparent_70%)]" />
            <span className="absolute inset-0 overflow-hidden rounded-full border border-champagne/60 bg-[radial-gradient(circle_at_35%_30%,#f6e6c4_0%,#cdb07a_30%,#7b5c33_65%,#1a1610_100%)] shadow-[inset_0_-6px_14px_rgba(0,0,0,0.5)]">
              <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35)_0%,transparent_45%)]" />
            </span>
            <span className="relative font-serif text-[17px] italic text-ink/85">Ask</span>
          </button>
        </div>
        {right.map(link)}
      </div>
    </nav>
  );
}
