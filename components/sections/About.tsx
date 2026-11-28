"use client";

import { profile } from "@/lib/data/profile";
import { Marquee, Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

export function About() {
  return (
    <section id="about" className="relative border-t hairline py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="01">Introduction</SectionLabel>
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <SplitHeading
              text="Procurement is where strategy meets the details."
              accent={["strategy", "details"]}
              className="font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05] text-ivory"
            />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-sand">{profile.intro}</p>
            </Reveal>
          </div>
          <div className="space-y-6 text-[15px] leading-[1.85] text-mist lg:pt-4">
            {profile.story.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="mt-16 border-t hairline pt-10 lg:mt-20">
          <p className="eyebrow mb-6 !text-mist">Areas of specialisation</p>
          {/* Mobile: two gently drifting rows of chips */}
          <div className="-mx-5 space-y-3 sm:-mx-8 lg:hidden" aria-label="Areas of specialisation">
            <Marquee items={profile.specialisations.slice(0, 6)} />
            <Marquee items={profile.specialisations.slice(6)} reverse />
          </div>
          <ul className="hidden flex-wrap gap-x-8 gap-y-4 lg:flex">
            {profile.specialisations.map((s, i) => (
              <li key={s} className="flex items-center gap-3 font-serif text-xl text-ivory/90 sm:text-2xl">
                {s}
                {i < profile.specialisations.length - 1 && <span aria-hidden className="text-champagne/60">·</span>}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-14 grid grid-cols-2 gap-px overflow-hidden border hairline bg-white/[0.06] sm:grid-cols-4">
          {[
            ["Experience", `${profile.experienceStatement}`],
            ["Current role", profile.currentRole],
            ["Organisation", profile.currentCompany],
            ["Languages", profile.languages.join(" · ")],
          ].map(([k, v]) => (
            <div key={k} className="bg-ink p-5 sm:p-7">
              <p className="text-[10px] uppercase tracking-[0.24em] text-mist">{k}</p>
              <p className="mt-3 text-sm text-ivory sm:text-[15px]">{v}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
