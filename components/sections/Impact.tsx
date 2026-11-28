"use client";

import { motion } from "motion/react";
import { impact } from "@/lib/data/profile";
import { SectionLabel, SplitHeading } from "@/components/ui/motion";

export function Impact() {
  return (
    <section id="impact" className="relative border-t hairline py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="05">Professional Impact</SectionLabel>
        <SplitHeading
          text="Scope and responsibility, in brief."
          accent={["responsibility,"]}
          className="mb-10 max-w-3xl font-serif lg:mb-16 text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]"
        />
        <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-px sm:overflow-hidden sm:border sm:hairline sm:bg-white/[0.06] sm:px-0 sm:pb-0 lg:grid-cols-5">
          {impact.map((item, i) => (
            <motion.li
              key={item.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ delay: i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex min-h-[250px] w-[78%] shrink-0 snap-center flex-col border hairline bg-gradient-to-b from-graphite/70 to-ink p-7 transition-colors duration-500 hover:bg-graphite sm:w-auto sm:border-0 sm:bg-ink sm:bg-none lg:min-h-[300px]"
            >
              <span className="font-serif text-sm italic text-mist">0{i + 1}</span>
              <p className="mt-8 font-serif text-4xl font-light text-gold lg:text-[2.6rem]">{item.value}</p>
              <p className="mt-3 text-[15px] font-medium text-ivory">{item.label}</p>
              <p className="mt-auto pt-6 text-[13px] leading-relaxed text-mist">{item.detail}</p>
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-champagne transition-transform duration-700 group-hover:scale-x-100" />
            </motion.li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-mist sm:hidden" aria-hidden>
          Swipe <span className="h-px w-8 bg-champagne/60" />
        </p>
      </div>
    </section>
  );
}
