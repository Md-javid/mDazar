"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, type HTMLMotionProps } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fade/slide-up reveal when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "p" | "span";
}) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/** Editorial heading: each word rises from a mask, staggered. Text remains in the DOM for SEO/AT. */
export function SplitHeading({
  text,
  className,
  as = "h2",
  delay = 0,
  accent,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
  delay?: number;
  accent?: string[];
}) {
  const Tag = motion[as];
  const words = text.split(" ");
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="mask-word">
          <motion.span
            className={`inline-block ${accent?.includes(w.replace(/[.,]/g, "")) ? "text-gold italic" : ""}`}
            variants={{ hidden: { y: "135%", rotate: 3 }, show: { y: "0%", rotate: 0 } }}
            transition={{ duration: 1.05, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Magnetic hover — the element drifts toward the pointer (fine pointers only). */
export function Magnetic({
  children,
  strength = 0.3,
  className,
  ...rest
}: { children: React.ReactNode; strength?: number } & HTMLMotionProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className ?? ""}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <Reveal className="mb-8 flex items-center gap-4">
      <span className="font-serif text-sm italic text-champagne">{index}</span>
      <span className="h-px w-10 bg-champagne/50" />
      <span className="eyebrow">{children}</span>
    </Reveal>
  );
}

/** Infinite, GPU-only marquee of chips (pauses for reduced motion via global CSS). */
export function Marquee({ items, reverse = false }: { items: readonly string[]; reverse?: boolean }) {
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <ul className={`marquee-track flex w-max gap-2.5 ${reverse ? "marquee-reverse" : ""}`}>
        {[...items, ...items].map((s, i) => (
          <li
            key={i}
            aria-hidden={i >= items.length}
            className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 font-serif text-[17px] text-ivory/90"
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
