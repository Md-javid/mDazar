"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { sites } from "@/lib/data/profile";
import { Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

/** Stylised, simplified UAE outline (not to scale, not a cartographic boundary). */
const UAE_PATH =
  "M40 268 L120 262 L200 258 L262 238 L300 216 L332 206 L368 194 L404 176 L436 150 L462 124 L486 100 L508 78 L528 60 L548 52 L556 74 L552 104 L560 138 L572 170 L566 198 L548 214 L540 244 L524 276 L512 312 L496 344 L470 360 L430 368 L380 372 L320 378 L250 384 L180 384 L120 372 L76 344 L52 310 Z";

export function Operations() {
  const [hover, setHover] = useState<string | null>(null);
  const areas = [...new Set(sites.mapped.map((s) => s.area))];

  return (
    <section id="operations" className="relative overflow-hidden border-t hairline bg-coal/40 py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="04">Procurement Across Operations</SectionLabel>
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SplitHeading
              text="Supporting operations across the Emirates."
              accent={["Emirates."]}
              className="font-serif text-[clamp(2.2rem,5vw,4.2rem)] font-light leading-[1.05]"
            />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-sand">
                Key sites supported by his procurement work at Enova, alongside global locations.
              </p>
            </Reveal>

            <div className="mt-10 space-y-8">
              {areas.map((area) => (
                <Reveal key={area}>
                  <p className="eyebrow mb-3 !text-mist">{area}</p>
                  <ul className="flex flex-wrap gap-2">
                    {sites.mapped
                      .filter((s) => s.area === area)
                      .map((s) => (
                        <li key={s.name}>
                          <button
                            type="button"
                            onMouseEnter={() => setHover(s.name)}
                            onMouseLeave={() => setHover(null)}
                            onFocus={() => setHover(s.name)}
                            onBlur={() => setHover(null)}
                            onClick={() => setHover(hover === s.name ? null : s.name)}
                            className={`rounded-full border px-4 py-2 text-[13px] transition-colors duration-300 ${
                              hover === s.name ? "border-champagne bg-champagne/10 text-ivory" : "border-white/10 text-sand"
                            }`}
                          >
                            {s.name}
                          </button>
                        </li>
                      ))}
                  </ul>
                </Reveal>
              ))}
              <Reveal>
                <p className="eyebrow mb-3 !text-mist">Also listed</p>
                <p className="text-[14px] text-sand">{sites.unmapped.join(" · ")}</p>
              </Reveal>
            </div>
          </div>

          <Reveal className="relative">
            <div className="glass relative overflow-hidden rounded-[2px] p-4 sm:p-8">
              <svg viewBox="0 0 600 440" className="h-auto w-full" role="img" aria-label="Stylised map of the UAE with procurement sites marked">
                <defs>
                  <linearGradient id="land" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#1d1c1a" />
                    <stop offset="1" stopColor="#141414" />
                  </linearGradient>
                  <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r=".8" fill="rgba(205,176,122,.18)" />
                  </pattern>
                </defs>
                <text x="70" y="120" className="fill-[#9b958a]" fontSize="11" letterSpacing="4">ARABIAN GULF</text>
                <motion.path
                  d={UAE_PATH}
                  fill="url(#land)"
                  stroke="rgba(205,176,122,.55)"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0, fillOpacity: 0 }}
                  whileInView={{ pathLength: 1, fillOpacity: 1 }}
                  viewport={{ once: true, margin: "-15%" }}
                  transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
                />
                <path d={UAE_PATH} fill="url(#dots)" />
                {/* connector lines from the Abu Dhabi hub */}
                {sites.mapped
                  .filter((s) => s.area !== "Abu Dhabi")
                  .map((s, i) => (
                    <motion.path
                      key={s.name}
                      d={`M336 228 Q ${(336 + s.x) / 2} ${Math.min(228, s.y) - 50} ${s.x} ${s.y}`}
                      fill="none"
                      stroke="rgba(205,176,122,.5)"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 1.4 + i * 0.2, duration: 1.4 }}
                    />
                  ))}
                {sites.mapped.map((s, i) => {
                  const on = hover === s.name;
                  return (
                    <motion.g
                      key={s.name}
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 1.2 + i * 0.12, duration: 0.6 }}
                      style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                      onMouseEnter={() => setHover(s.name)}
                      onMouseLeave={() => setHover(null)}
                    >
                      <circle cx={s.x} cy={s.y} r={on ? 16 : 10} fill="rgba(205,176,122,.12)" className="transition-all duration-500" />
                      <circle cx={s.x} cy={s.y} r={on ? 5 : 3.5} fill="#cdb07a" className="transition-all duration-500" />
                      <text
                        x={s.x + 12}
                        y={s.y - 10}
                        fontSize="12"
                        className={`fill-[#f3ede2] transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
                      >
                        {s.name}
                      </text>
                    </motion.g>
                  );
                })}
                <text x="300" y="214" fontSize="10" letterSpacing="3" className="fill-[#9b958a]" textAnchor="end">ABU DHABI</text>
                <text x="482" y="124" fontSize="10" letterSpacing="3" className="fill-[#9b958a]">DUBAI</text>
                <text x="500" y="318" fontSize="10" letterSpacing="3" className="fill-[#9b958a]">AL AIN</text>
              </svg>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-mist">{sites.disclaimer}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
