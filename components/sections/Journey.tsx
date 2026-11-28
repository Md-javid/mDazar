"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { career } from "@/lib/data/profile";
import { Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

export function Journey() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const [open, setOpen] = useState<string | null>(career[0].id);

  return (
    <section id="journey" className="relative border-t hairline bg-coal/40 py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="02">Career Journey</SectionLabel>
        <div className="mb-16 flex flex-col justify-between gap-6 lg:mb-24 lg:flex-row lg:items-end">
          <SplitHeading
            text="A career shaped by people, process and procurement."
            accent={["procurement."]}
            className="max-w-3xl font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]"
          />
          <Reveal>
            <p className="max-w-sm text-sm leading-relaxed text-mist">
              Four organisations across India and the UAE. Tap a role to see responsibilities and highlights.
            </p>
          </Reveal>
        </div>

        <ol ref={ref} className="relative">
          {/* Scroll-linked progress line */}
          <div aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-white/10 md:left-[calc(25%+7px)]">
            <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-champagne to-bronze" />
          </div>

          {career.map((role, i) => {
            const isOpen = open === role.id;
            return (
              <Reveal as="li" key={role.id} delay={i * 0.05} className="relative grid gap-4 pb-12 pl-10 md:grid-cols-[25%_1fr] md:gap-0 md:pl-0 last:pb-0">
                <div className="md:pr-12 md:text-right">
                  <p className="font-serif text-4xl font-light text-ivory/90 md:text-5xl">{role.start}</p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-mist">{role.period}</p>
                </div>
                <span
                  aria-hidden
                  className={`absolute left-0 top-3 h-[15px] w-[15px] rounded-full border transition-colors duration-500 md:left-[25%] ${
                    isOpen ? "border-champagne bg-champagne" : "border-champagne/60 bg-ink"
                  }`}
                >
                  {role.current && <span className="absolute inset-0 animate-ping rounded-full bg-champagne/50" />}
                </span>
                <div className="md:pl-12">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : role.id)}
                    aria-expanded={isOpen}
                    aria-controls={`role-${role.id}`}
                    className="group w-full border-b hairline pb-6 text-left"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <div>
                        <h3 className="font-serif text-2xl text-ivory transition-colors duration-300 group-hover:text-champagne sm:text-3xl">
                          {role.organisation}
                        </h3>
                        <p className="mt-2 text-sm text-sand">
                          {role.designation} <span className="text-mist">· {role.location}</span>
                          {role.current && (
                            <span className="ml-3 rounded-full border border-champagne/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-champagne">
                              Current
                            </span>
                          )}
                        </p>
                        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-mist">{role.summary}</p>
                      </div>
                      <span
                        aria-hidden
                        className={`mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg text-champagne transition-transform duration-500 ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      >
                        +
                      </span>
                    </div>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`role-${role.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-10 pt-8 lg:grid-cols-[1.4fr_1fr]">
                          <div>
                            <p className="eyebrow mb-4 !text-mist">Responsibilities</p>
                            <ul className="space-y-3">
                              {role.responsibilities.map((r, ri) => (
                                <motion.li
                                  key={r}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.1 + ri * 0.03, duration: 0.6 }}
                                  className="flex gap-3 text-[14px] leading-relaxed text-sand"
                                >
                                  <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-champagne/70" />
                                  {r}
                                </motion.li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="eyebrow mb-4 !text-mist">Highlights</p>
                            <ul className="space-y-3">
                              {role.highlights.map((h) => (
                                <li key={h} className="border-l border-champagne/50 pl-4 font-serif text-lg leading-snug text-ivory">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
