"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { expertise } from "@/lib/data/profile";
import { Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

export function Expertise() {
  const [active, setActive] = useState(0);
  const group = expertise[active];

  return (
    <section id="expertise" className="relative border-t hairline py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="03">Expertise</SectionLabel>
        <SplitHeading
          text="Six disciplines, one commercial mindset."
          accent={["commercial"]}
          className="mb-10 max-w-3xl font-serif lg:mb-16 text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]"
        />

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Group selector — a real tablist for keyboard users */}
          <div role="tablist" aria-label="Competency groups" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
            {expertise.map((g, i) => {
              const on = i === active;
              return (
                <button
                  key={g.id}
                  role="tab"
                  id={`tab-${g.id}`}
                  aria-selected={on}
                  aria-controls="expertise-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={(e) => {
                    setActive(i);
                    e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                  }}
                  onMouseEnter={() => matchMedia("(hover:hover)").matches && setActive(i)}
                  onKeyDown={(e) => {
                    if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) {
                      e.preventDefault();
                      const n = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + expertise.length) % expertise.length;
                      setActive(n);
                      document.getElementById(`tab-${expertise[n].id}`)?.focus();
                    }
                  }}
                  className={`group relative flex shrink-0 items-center gap-5 rounded-full border px-4 py-2.5 text-left transition-colors duration-300 lg:rounded-none lg:border-0 lg:border-b lg:px-0 lg:py-5 ${
                    on ? "border-champagne/70 bg-champagne/10 lg:bg-transparent" : "border-white/10"
                  } lg:border-[color:var(--line)]`}
                >
                  <span className={`hidden font-serif text-sm italic transition-colors duration-500 lg:inline ${on ? "text-champagne" : "text-mist"}`}>
                    0{i + 1}
                  </span>
                  <span
                    className={`whitespace-nowrap text-[13px] transition-all duration-500 lg:whitespace-normal lg:font-serif lg:text-3xl ${
                      on ? "text-ivory lg:translate-x-2" : "text-sand lg:text-ivory/45 lg:group-hover:text-ivory/80"
                    }`}
                  >
                    {g.title}
                  </span>
                  {on && (
                    <motion.span
                      layoutId="expertise-indicator"
                      className="absolute bottom-[-1px] left-0 hidden h-px w-full bg-champagne lg:block"
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div id="expertise-panel" role="tabpanel" aria-labelledby={`tab-${group.id}`} className="relative lg:min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) < 60) return;
                  setActive((a) => (a + (info.offset.x < 0 ? 1 : -1) + expertise.length) % expertise.length);
                }}
                className="glass relative h-full touch-pan-y overflow-hidden rounded-[2px] p-6 sm:p-10"
              >
                <Orbit index={active} />
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{`Discipline 0${active + 1}`}</p>
                  <span aria-hidden className="flex gap-1.5 lg:hidden">
                    {expertise.map((g, i) => (
                      <span key={g.id} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-5 bg-champagne" : "w-1 bg-white/20"}`} />
                    ))}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-3xl text-ivory sm:text-4xl">{group.title}</h3>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-sand">{group.blurb}</p>
                <ul className="relative mt-10 grid gap-x-8 sm:grid-cols-2">
                  {group.items.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.05, duration: 0.6 }}
                      className="flex items-center gap-3 border-t hairline py-3.5 text-[14px] text-ivory/90"
                    >
                      <motion.span
                        className="h-px bg-champagne"
                        initial={{ width: 0 }}
                        animate={{ width: 14 }}
                        transition={{ delay: 0.25 + i * 0.05, duration: 0.6 }}
                      />
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Decorative rotating orbit — shifts angle with the selected discipline. */
function Orbit({ index }: { index: number }) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 200 200"
      className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 opacity-40"
      animate={{ rotate: index * 60 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(205,176,122,.35)" strokeWidth=".6" />
      <circle cx="100" cy="100" r="95" fill="none" stroke="rgba(205,176,122,.18)" strokeWidth=".6" strokeDasharray="2 5" />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <circle key={i} cx={100 + 70 * Math.cos(a)} cy={100 + 70 * Math.sin(a)} r={i === 0 ? 4 : 2} fill="#cdb07a" />;
      })}
    </motion.svg>
  );
}
