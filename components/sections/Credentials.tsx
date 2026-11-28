"use client";

import { education, learning, ongoing, qualifications } from "@/lib/data/profile";
import { Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

type Item = { title: string; issuer?: string; institution?: string; period: string; note?: string };

function Column({ label, items, status }: { label: string; items: Item[]; status: "done" | "ongoing" }) {
  return (
    <div>
      <p className="eyebrow mb-6 flex items-center gap-3 !text-mist">
        <span className={`h-1.5 w-1.5 rounded-full ${status === "done" ? "bg-champagne" : "border border-champagne"}`} />
        {label}
      </p>
      <ul className="relative space-y-0 border-l hairline">
        {items.map((it, i) => (
          <Reveal as="li" key={it.title + it.period} delay={i * 0.06} className="relative pb-8 pl-6 last:pb-0">
            <span
              aria-hidden
              className={`absolute -left-[4.5px] top-2 h-2 w-2 rounded-full ${status === "done" ? "bg-champagne" : "border border-champagne bg-ink"}`}
            />
            <p className="text-[11px] uppercase tracking-[0.2em] text-champagne">{it.period}</p>
            <h3 className="mt-2 font-serif text-xl leading-snug text-ivory sm:text-2xl">{it.title}</h3>
            <p className="mt-1 text-[13px] text-sand">{it.institution ?? it.issuer}</p>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function Credentials() {
  return (
    <section id="credentials" className="relative border-t hairline bg-coal/40 py-20 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="06">Certifications & Education</SectionLabel>
        <SplitHeading
          text="Credentials, earned and in progress."
          accent={["earned"]}
          className="mb-16 max-w-3xl font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.05]"
        />
        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          <Column label="Education — completed" items={education} status="done" />
          <Column label="Professional qualifications — completed" items={qualifications} status="done" />
          <div className="space-y-14 md:col-span-2 lg:col-span-1">
            <Column label="Ongoing" items={ongoing} status="ongoing" />
            <div>
              <p className="eyebrow mb-6 !text-mist">Professional learning</p>
              <ul className="divide-y divide-white/[0.06] border-y hairline">
                {learning.map((l, i) => (
                  <Reveal as="li" key={l.title} delay={i * 0.03} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="text-[13px] text-sand">
                      {l.title} <span className="text-mist">· {l.issuer}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-mist">{l.period}</span>
                  </Reveal>
                ))}
              </ul>
              <p className="mt-4 text-xs text-mist">Selected certificates</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
