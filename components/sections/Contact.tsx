"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/lib/data/profile";
import { Magnetic, Reveal, SectionLabel, SplitHeading } from "@/components/ui/motion";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        form.reset();
        setStatus({ kind: "sent", message: "Thank you — your message has been delivered. Mohamed will be in touch." });
      } else {
        if (json.errors) setErrors(json.errors);
        setStatus({ kind: "error", message: json.error || "Something went wrong. Please email directly." });
      }
    } catch {
      setStatus({ kind: "error", message: "Network error — please check your connection or email directly." });
    }
  }

  const field =
    "peer w-full border-0 border-b border-white/15 bg-transparent px-0 pb-3 pt-6 text-[15px] text-ivory placeholder-transparent outline-none transition-colors duration-300 focus:border-champagne focus:ring-0";
  const label =
    "pointer-events-none absolute left-0 top-1 text-[11px] uppercase tracking-[0.2em] text-mist transition-all duration-300 peer-placeholder-shown:top-6 peer-placeholder-shown:text-[14px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-1 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-[0.2em] peer-focus:text-champagne";

  return (
    <section id="contact" className="relative overflow-hidden border-t hairline bg-coal/40 py-20 sm:py-32 lg:py-40">
      <div aria-hidden className="pointer-events-none absolute -bottom-1/2 left-1/2 h-[80vmax] w-[80vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(205,176,122,0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionLabel index="08">Contact</SectionLabel>
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <SplitHeading
              text="Let's build value together."
              accent={["value"]}
              className="font-serif text-[clamp(2.6rem,6vw,5.4rem)] font-light leading-[1.08]"
            />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-sand">
                Open to conversations about procurement, facilities services and supply chain opportunities.
              </p>
            </Reveal>
            <Reveal delay={0.15} className="mt-12 space-y-0 border-t hairline">
              {[
                ["Email", profile.email, `mailto:${profile.email}`],
                ["Phone", profile.phone, profile.phoneHref],
                ["LinkedIn", "mohamed-azarudeen-cppm", profile.linkedin],
                ["Location", profile.location, null],
              ].map(([k, v, href]) => (
                <div key={k} className="flex flex-col gap-1 border-b hairline py-5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-mist">{k}</span>
                  {href ? (
                    <a
                      href={href}
                      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="link-underline w-fit font-serif text-xl text-ivory hover:text-champagne sm:text-2xl"
                    >
                      {v}
                    </a>
                  ) : (
                    <span className="font-serif text-xl text-ivory sm:text-2xl">{v}</span>
                  )}
                </div>
              ))}
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <form onSubmit={onSubmit} noValidate className="glass rounded-[2px] p-6 sm:p-10" aria-describedby="form-status">
              <p className="eyebrow mb-4">Send a message</p>
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                {[
                  { name: "name", label: "Your name", type: "text", auto: "name", required: true },
                  { name: "email", label: "Email address", type: "email", auto: "email", required: true },
                ].map((f) => (
                  <div key={f.name} className="relative">
                    <input
                      id={f.name}
                      name={f.name}
                      type={f.type}
                      autoComplete={f.auto}
                      placeholder={f.label}
                      required={f.required}
                      maxLength={f.name === "email" ? 200 : 100}
                      aria-invalid={!!errors[f.name]}
                      aria-describedby={errors[f.name] ? `${f.name}-err` : undefined}
                      className={field}
                    />
                    <label htmlFor={f.name} className={label}>{f.label}</label>
                    {errors[f.name] && <p id={`${f.name}-err`} className="mt-2 text-xs text-[#e8a090]">{errors[f.name]}</p>}
                  </div>
                ))}
              </div>
              <div className="relative mt-4 sm:mt-6">
                <input id="company" name="company" type="text" autoComplete="organization" placeholder="Company (optional)" maxLength={120} className={field} />
                <label htmlFor="company" className={label}>Company (optional)</label>
              </div>
              <div className="relative mt-4 sm:mt-6">
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Your message"
                  required
                  maxLength={4000}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "message-err" : undefined}
                  className={`${field} resize-none`}
                />
                <label htmlFor="message" className={label}>Your message</label>
                {errors.message && <p id="message-err" className="mt-2 text-xs text-[#e8a090]">{errors.message}</p>}
              </div>
              {/* honeypot — hidden from people and assistive tech */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Magnetic>
                  <button
                    type="submit"
                    disabled={status.kind === "sending"}
                    className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-ivory px-7 py-4 text-[13px] font-semibold tracking-wide text-ink disabled:opacity-60"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-champagne transition-transform duration-500 group-hover:translate-y-0" />
                    <span className="relative">{status.kind === "sending" ? "Sending…" : "Send message"}</span>
                    <span className="relative">→</span>
                  </button>
                </Magnetic>
              </div>
              <div id="form-status" aria-live="polite" className="min-h-[1.5rem]">
                <AnimatePresence mode="wait">
                  {(status.kind === "sent" || status.kind === "error") && (
                    <motion.p
                      key={status.kind + status.message}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`mt-6 text-sm ${status.kind === "sent" ? "text-champagne" : "text-[#e8a090]"}`}
                    >
                      {status.message}{" "}
                      {status.kind === "error" && (
                        <a href={`mailto:${profile.email}`} className="underline underline-offset-4">
                          Email {profile.email}
                        </a>
                      )}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
