"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { MotionConfig, motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import { Cursor } from "./ui/Cursor";

type Ctx = { scrollTo: (target: string) => void; reduced: boolean };
const ScrollCtx = createContext<Ctx>({ scrollTo: () => {}, reduced: false });
export const useSmoothScroll = () => useContext(ScrollCtx);

export function Providers({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [reduced, setReduced] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Lenis smooth scrolling: desktop mouse/trackpad only. Phones and tablets keep fully
  // native scrolling (no extra rAF loop, no interference with momentum or overlays).
  useEffect(() => {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const stop = () => lenis.stop();
    const start = () => lenis.start();
    addEventListener("scroll-lock", stop);
    addEventListener("scroll-unlock", start);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll-lock", stop);
      removeEventListener("scroll-unlock", start);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  // Loader — brief, never blocks content for long
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), reduced ? 0 : 1100);
    return () => clearTimeout(t);
  }, [reduced]);

  const scrollTo = (target: string) => {
    const el = target === "#top" ? document.body : document.querySelector(target);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: target === "#top" ? 0 : -72, duration: 1.4 });
    else (el as HTMLElement).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    history.replaceState(null, "", target === "#top" ? location.pathname : target);
  };

  // Intercept in-page anchor clicks globally for smooth navigation
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const href = a.getAttribute("href")!;
      if (href.length < 2 || href === "#main") return;
      e.preventDefault();
      scrollTo(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  });

  return (
    <ScrollCtx.Provider value={{ scrollTo, reduced }}>
      <MotionConfig reducedMotion="user" transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.9 }}>
        <ScrollProgress />
        <AnimatePresence>{loading && <Loader key="loader" />}</AnimatePresence>
        {children}
        {!reduced && <Cursor />}
      </MotionConfig>
    </ScrollCtx.Provider>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-bronze via-champagne to-[#efdcb3]"
    />
  );
}

function Loader() {
  return (
    <motion.div
      aria-hidden
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink"
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex flex-col items-center gap-6">
        <p className="font-serif text-4xl font-light text-ivory sm:text-5xl">
          {"Mohamed Azarudeen".split("").map((ch, i) => (
            <motion.span
              key={i}
              className={`inline-block ${i > 7 ? "italic text-champagne" : ""}`}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.7, delay: i * 0.025 }}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
        </p>
        <div className="h-px w-40 overflow-hidden bg-white/10">
          <motion.div
            className="h-full bg-champagne"
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
      </div>
    </motion.div>
  );
}
