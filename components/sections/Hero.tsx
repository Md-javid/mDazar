"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { profile } from "@/lib/data/profile";
import { Magnetic } from "@/components/ui/motion";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero({ portrait }: { portrait: string | null }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const yImg = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const yMobileImg = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scaleMobileImg = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  // Scroll-linked parallax only on desktop: on phones JS-driven transforms trail native
  // momentum scrolling by a frame and read as jitter.
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px) and (pointer: fine)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const line1 = ["Building", "Value", "Through"];
  const line2 = ["Strategic", "Procurement."];

  return (
    <section id="top" ref={ref} className="grain relative overflow-hidden pb-16 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-20 lg:pt-24">
      <Backdrop />

      {/* ── Mobile: full-bleed editorial portrait ── */}
      <div className="relative h-[64svh] min-h-[420px] w-full overflow-hidden lg:hidden">
        <motion.div
          className="absolute inset-0"
          style={desktop ? { y: yMobileImg, scale: scaleMobileImg } : { scale: 1.04 }}
          initial={{ opacity: 0, filter: "blur(8px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.4, delay: 0.9, ease: EASE }}
        >
          {portrait ? (
            <Image src={portrait} alt={`Portrait of ${profile.name}`} fill priority sizes="100vw" className="object-cover object-[50%_18%]" />
          ) : (
            <NameFallback />
          )}
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <motion.div
          className="glass absolute right-4 top-24 rounded-full px-3 py-1.5"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <p className="flex items-center gap-2 text-[11px] text-ivory">
            <Pulse /> {profile.locationShort}
          </p>
        </motion.div>
      </div>

      <div className="relative mx-auto -mt-36 grid w-full max-w-[1400px] items-center gap-14 px-5 sm:-mt-44 sm:px-8 lg:mt-0 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10 lg:px-12">
        <motion.div style={desktop ? { y: yText, opacity: fade } : undefined}>
          <motion.p
            className="eyebrow mb-5 flex items-center gap-3 lg:mb-7"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.2, ease: EASE }}
          >
            <span className="h-px w-8 bg-champagne" />
            <span className="lg:hidden">{profile.currentRole}</span>
            <span className="hidden lg:inline">{profile.positioning}</span>
          </motion.p>

          <h1 className="font-serif text-[clamp(2.75rem,11.5vw,7.4rem)] font-light leading-[1.05] tracking-[-0.01em] text-ivory">
            <span className="sr-only">{profile.name}: Building Value Through Strategic Procurement.</span>
            {[line1, line2].map((line, li) => (
              <span key={li} className="block" aria-hidden>
                {line.map((w, i) => (
                  <span key={w} className="mask-word">
                    <motion.span
                      className={`inline-block ${li === 1 ? "text-gold italic" : ""}`}
                      initial={{ y: "135%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 1.25, delay: 1.0 + (li * 3 + i) * 0.08, ease: EASE }}
                    >
                      {w}
                    </motion.span>
                    {i < line.length - 1 && " "}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-6 max-w-xl text-[15px] leading-relaxed text-sand sm:text-base lg:mt-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.55, ease: EASE }}
          >
            {profile.subheadline}
          </motion.p>

          {/* Mobile fact chips */}
          <motion.ul
            className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 lg:hidden"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.65, ease: EASE }}
          >
            {[profile.currentCompany, `${profile.experienceStatement} experience`, "CPPM certified", "Facilities procurement"].map((c) => (
              <li key={c} className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12px] text-sand">
                {c}
              </li>
            ))}
          </motion.ul>

          <motion.div
            className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4 lg:mt-10"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.75, ease: EASE }}
          >
            <Magnetic className="col-span-2 sm:col-span-1">
              <a
                href="#journey"
                data-cursor="View"
                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-ivory px-6 py-4 text-[14px] font-semibold tracking-wide text-ink active:scale-[0.98] sm:inline-flex sm:w-auto sm:px-7 sm:text-[13px]"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-champagne transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0" />
                <span className="relative">Explore My Experience</span>
                <span className="relative transition-transform duration-500 group-hover:translate-x-1">→</span>
              </a>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <a
                href={profile.cv}
                download
                className="flex w-full items-center justify-center gap-2 rounded-full border border-ivory/25 px-5 py-3.5 text-[13px] font-medium tracking-wide text-ivory transition-colors duration-500 hover:border-champagne hover:bg-champagne/10 active:scale-[0.98] sm:inline-flex sm:w-auto sm:px-7 sm:py-4"
              >
                Download CV <span aria-hidden>↓</span>
              </a>
            </Magnetic>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-white/10 px-5 py-3.5 text-[13px] text-sand active:scale-[0.98] sm:ml-1 sm:border-0 sm:px-0 sm:hover:text-ivory"
            >
              <span className="sm:link-underline">LinkedIn</span> <span aria-hidden>↗</span>
            </a>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: yImg }} className="relative mx-auto hidden w-full lg:block">
          <Portrait portrait={portrait} />
        </motion.div>
      </div>

      <motion.a
        href="#about"
        aria-label="Scroll to introduction"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-mist lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-white/10">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-champagne"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          />
        </span>
      </motion.a>
    </section>
  );
}

function Pulse() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-champagne/60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-champagne" />
    </span>
  );
}

/** Shown only if no portrait file exists in public/images. */
function NameFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-graphite to-coal" role="img" aria-label={profile.name}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(205,176,122,0.16),transparent_60%)]" />
      <p className="px-8 text-center font-serif text-5xl font-light leading-tight text-ivory/90">
        Mohamed <span className="text-gold italic">Azarudeen</span>
      </p>
    </div>
  );
}

function Portrait({ portrait }: { portrait: string | null }) {
  return (
    <div className="relative">
      <motion.div
        initial={{ clipPath: "inset(100% 0 0 0)" }}
        animate={{ clipPath: "inset(0% 0 0 0)" }}
        transition={{ duration: 1.5, delay: 1.1, ease: [0.76, 0, 0.24, 1] }}
        className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-white/10 bg-gradient-to-b from-graphite to-coal"
      >
        {portrait ? (
          <Image src={portrait} alt={`Portrait of ${profile.name}`} fill priority sizes="34vw" className="object-cover object-top" />
        ) : (
          <NameFallback />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/90 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5">
          <p className="font-serif text-2xl text-ivory">{profile.name}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-champagne">{profile.currentRole}</p>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 2, duration: 1 }}
        className="glass absolute -left-10 top-8 rounded-[2px] px-4 py-3"
      >
        <p className="text-[10px] uppercase tracking-[0.22em] text-mist">Based in</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-ivory">
          <Pulse /> {profile.locationShort}
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 2.15, duration: 1 }}
        className="glass absolute -right-8 bottom-24 rounded-[2px] px-4 py-3"
      >
        <p className="text-[10px] uppercase tracking-[0.22em] text-mist">Currently</p>
        <p className="mt-1 text-sm text-ivory">{profile.currentCompany}</p>
      </motion.div>
    </div>
  );
}

/** Subtle animated background: drifting champagne light + fine grid lines. GPU-only transforms. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 hidden bg-[linear-gradient(to_right,rgba(243,237,226,0.035)_1px,transparent_1px)] bg-[size:calc(100%/6)_100%] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] lg:block" />
      {/* Radial gradients are already soft, so no CSS blur filter (very costly on phones). Drift only on desktop. */}
      <motion.div
        className="absolute -top-[20%] left-[8%] hidden h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(205,176,122,0.13),transparent_62%)] lg:block"
        animate={{ x: ["0%", "8%", "-4%", "0%"], y: ["0%", "6%", "10%", "0%"] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-[30%] right-[-10%] hidden h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(165,129,79,0.12),transparent_60%)] lg:block"
        animate={{ x: ["0%", "-8%", "3%", "0%"], y: ["0%", "-6%", "4%", "0%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_at_30%_0%,rgba(205,176,122,0.10),transparent_65%)] lg:hidden" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
    </div>
  );
}
