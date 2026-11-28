"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile, testimonials } from "@/lib/data/profile";
import { SectionLabel, SplitHeading } from "@/components/ui/motion";

export function Testimonials() {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const go = useCallback(
    (d: number) => setState(([i]) => [(i + d + testimonials.length) % testimonials.length, d]),
    [],
  );

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 9000);
    return () => clearInterval(t);
  }, [paused, go, index]);

  const t = testimonials[index];

  return (
    <section
      id="testimonials"
      className="relative border-t hairline py-20 sm:py-32 lg:py-40"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="07">Recommendations</SectionLabel>
        <SplitHeading
          text="In the words of colleagues."
          accent={["colleagues."]}
          className="mb-14 max-w-3xl font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]"
        />

        <div
          className="relative grid gap-10 lg:grid-cols-[1fr_280px]"
          role="region"
          aria-roledescription="carousel"
          aria-label="LinkedIn recommendations"
        >
          <div className="relative min-h-[340px] sm:min-h-[300px]">
            <span aria-hidden className="pointer-events-none absolute -left-2 -top-16 font-serif text-[10rem] leading-none text-champagne/15 sm:-top-20 sm:text-[14rem]">
              &ldquo;
            </span>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={index}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40, filter: "blur(6px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: dir * -40, filter: "blur(6px)" }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
                aria-live="polite"
                className="relative touch-pan-y"
              >
                <blockquote className="font-serif text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-[1.4] text-ivory">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne/40 font-serif text-lg text-champagne">
                    {t.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </span>
                  <span>
                    <span className="block text-[15px] font-medium text-ivory">{t.name}</span>
                    <span className="block text-[12px] text-mist">
                      {t.title} · {t.relationship} · {t.date}
                    </span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="flex flex-col justify-between gap-8 lg:border-l lg:hairline lg:pl-10">
            <ol className="space-y-1">
              {testimonials.map((x, i) => (
                <li key={x.name}>
                  <button
                    type="button"
                    onClick={() => setState([i, i > index ? 1 : -1])}
                    aria-current={i === index}
                    aria-label={`Show recommendation from ${x.name}`}
                    className={`flex w-full items-center gap-3 py-2 text-left text-[13px] transition-colors duration-300 ${
                      i === index ? "text-ivory" : "text-mist hover:text-sand"
                    }`}
                  >
                    <span className={`h-px transition-all duration-500 ${i === index ? "w-8 bg-champagne" : "w-4 bg-white/20"}`} />
                    {x.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex items-center gap-3">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => go(d)}
                  aria-label={d < 0 ? "Previous recommendation" : "Next recommendation"}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne"
                >
                  {d < 0 ? "←" : "→"}
                </button>
              ))}
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="link-underline ml-2 text-[12px] text-mist hover:text-ivory">
                View on LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
