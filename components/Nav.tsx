"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav, profile } from "@/lib/data/profile";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  const openRef = useRef(open);
  openRef.current = open;

  // Hide-on-scroll with a dead zone: only toggles after a deliberate 24px move in one
  // direction, so momentum scrolling and edge bounce on phones can't make the bar flicker.
  useEffect(() => {
    let anchor = window.scrollY;
    let isHidden = false;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      setScrolled(y > 40);
      if (openRef.current || y < 400) {
        anchor = y;
        if (isHidden) setHidden((isHidden = false));
        return;
      }
      const delta = y - anchor;
      if (delta > 24 && !isHidden) setHidden((isHidden = true));
      else if (delta < -24 && isHidden) setHidden((isHidden = false));
      if ((isHidden && delta > 0) || (!isHidden && delta < 0) || Math.abs(delta) > 24) anchor = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // Active section highlighting
  useEffect(() => {
    const els = nav.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[77] transform-gpu transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${
          open
            ? "border-b border-transparent bg-transparent"
            : scrolled
              ? "border-b border-white/[0.06] bg-ink/90 lg:bg-ink/70 lg:backdrop-blur-xl"
              : "border-b border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top" className="group flex items-baseline gap-2" aria-label={`${profile.name}, back to top`}>
            <span className="font-serif text-[21px] leading-none tracking-[0.01em] text-ivory sm:text-[23px]">
              Mohamed <span className="italic text-champagne transition-colors duration-500 group-hover:text-ivory">Azarudeen</span>
            </span>
            <span aria-hidden className="h-1 w-1 translate-y-[-2px] rounded-full bg-champagne transition-transform duration-500 group-hover:scale-150" />
          </a>
          <ul className="hidden items-center gap-7 lg:flex">
            {nav.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className={`link-underline pb-1 text-[13px] tracking-wide transition-colors duration-300 ${
                    active === n.href ? "text-ivory" : "text-mist hover:text-ivory"
                  }`}
                  aria-current={active === n.href ? "true" : undefined}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <a
              href={profile.cv}
              download
              className="hidden rounded-full border border-champagne/40 px-4 py-2 text-[12px] font-medium tracking-wide text-ivory transition-colors duration-300 hover:border-champagne hover:bg-champagne/10 md:inline-block"
            >
              Download CV
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-white/10 bg-ink/40 [-webkit-tap-highlight-color:transparent] lg:hidden"
            >
              <span className={`absolute h-px w-5 bg-ivory transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span className={`absolute h-px w-5 bg-ivory transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[76] flex flex-col overflow-y-auto overscroll-contain bg-ink px-6 pb-10 pt-28 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="flex flex-col gap-1">
              {nav.map((n, i) => (
                <motion.li
                  key={n.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 border-b border-white/[0.06] py-4 font-serif text-4xl font-light text-ivory"
                  >
                    <span className="font-sans text-xs text-champagne">0{i + 1}</span>
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-3 text-sm text-sand">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.phoneHref}>{profile.phone}</a>
              <a href={profile.cv} download className="mt-2 inline-flex w-fit rounded-full border border-champagne/50 px-5 py-3 text-ivory">
                Download CV
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
