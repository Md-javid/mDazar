"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Refined glow cursor.
 *  - Crisp ivory dot that tracks the pointer exactly.
 *  - A thin ring that follows with gentle easing; over interactive elements it widens into a
 *    softly lit disc (and shows a label for [data-cursor] targets).
 *  - A soft ambient champagne glow that drifts behind the pointer.
 *  - A short, silk-thin light trail that appears only while moving and fades out at rest.
 *
 * Fine pointers with hover only (never on touch). Everything is pointer-events: none, so
 * clicks and text selection are never blocked; the native caret returns over inputs.
 * The parent disables it for prefers-reduced-motion. Transforms + one small canvas only.
 */

const POINTS = 14;

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setEnabled(mq.matches);
    const on = () => setEnabled(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const cvs = canvas.current!;
    const ctx = cvs.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      cvs.width = innerWidth * dpr;
      cvs.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { ...mouse };
    const glowPos = { ...mouse };
    const trail = Array.from({ length: POINTS }, () => ({ ...mouse }));
    let visible = false;
    let hover = 0, hoverTarget = 0;
    let scale = 1, scaleTarget = 1;
    let pressed = false;
    let energy = 0; // 0 at rest → 1 when moving briskly
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const v = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      energy = Math.min(1, energy + v / 120);
      if (!visible) {
        visible = true;
        trail.forEach((p) => ((p.x = mouse.x), (p.y = mouse.y)));
        ringPos.x = glowPos.x = mouse.x;
        ringPos.y = glowPos.y = mouse.y;
        for (const el of [dot.current!, ring.current!, glow.current!]) el.style.opacity = "1";
      }
      const el = (e.target as HTMLElement).closest?.(
        "a,button,[role=button],[role=tab],[data-cursor],input,textarea,select,label,summary",
      );
      const isField = !!el && /INPUT|TEXTAREA|SELECT/.test(el.tagName);
      const text = (el as HTMLElement | null)?.dataset?.cursor;
      hoverTarget = el && !isField ? 1 : 0;
      scaleTarget = isField ? 0.5 : text ? 2.1 : el ? 1.55 : 1;
      ring.current!.dataset.state = isField ? "field" : el ? "hover" : "idle";
      label.current!.textContent = text || "";
    };
    const onLeave = () => {
      visible = false;
      for (const el of [dot.current!, ring.current!, glow.current!]) el.style.opacity = "0";
    };
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);

    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      const ease = (k: number) => 1 - Math.pow(1 - k, dt); // frame-rate independent lerp

      energy *= Math.pow(0.92, dt);
      hover += (hoverTarget - hover) * ease(0.14);
      scale += ((pressed ? scaleTarget * 0.85 : scaleTarget) - scale) * ease(0.18);
      ringPos.x += (mouse.x - ringPos.x) * ease(0.16);
      ringPos.y += (mouse.y - ringPos.y) * ease(0.16);
      glowPos.x += (mouse.x - glowPos.x) * ease(0.07);
      glowPos.y += (mouse.y - glowPos.y) * ease(0.07);

      trail[0].x += (mouse.x - trail[0].x) * ease(0.6);
      trail[0].y += (mouse.y - trail[0].y) * ease(0.6);
      for (let i = 1; i < POINTS; i++) {
        trail[i].x += (trail[i - 1].x - trail[i].x) * ease(0.38);
        trail[i].y += (trail[i - 1].y - trail[i].y) * ease(0.38);
      }

      dot.current!.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0) translate(-50%,-50%) scale(${1 - hover * 0.5})`;
      ring.current!.style.transform = `translate3d(${ringPos.x}px,${ringPos.y}px,0) translate(-50%,-50%) scale(${scale})`;
      label.current!.style.transform = `scale(${1 / scale})`;
      glow.current!.style.transform = `translate3d(${glowPos.x}px,${glowPos.y}px,0) translate(-50%,-50%) scale(${1 + hover * 0.35})`;
      glow.current!.style.opacity = visible ? String(0.75 + hover * 0.25) : "0";

      // Silk trail — tapered, fades entirely when the pointer rests
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (visible && energy > 0.02) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < POINTS - 1; i++) {
          const k = 1 - i / POINTS;
          const a = trail[i - 1], b = trail[i], c = trail[i + 1];
          ctx.beginPath();
          ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
          ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
          ctx.strokeStyle = `rgba(232,212,170,${0.32 * k * energy})`;
          ctx.lineWidth = 1.8 * k + 0.3;
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("resize", resize);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("resize", resize);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[94] h-[320px] w-[320px] rounded-full opacity-0 mix-blend-screen transition-opacity duration-700"
        style={{
          willChange: "transform",
          background: "radial-gradient(circle, rgba(205,176,122,0.10) 0%, rgba(205,176,122,0.04) 35%, transparent 68%)",
        }}
      />
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[95] h-full w-full" />
      <div
        ref={ring}
        aria-hidden
        data-state="idle"
        className="pointer-events-none fixed left-0 top-0 z-[96] flex h-8 w-8 items-center justify-center rounded-full border border-champagne/40 opacity-0 transition-[background-color,border-color,box-shadow,opacity] duration-500 data-[state=field]:border-champagne/25 data-[state=hover]:border-champagne/70 data-[state=hover]:bg-champagne/[0.07] data-[state=hover]:shadow-[0_0_22px_-2px_rgba(205,176,122,0.35)]"
        style={{ willChange: "transform" }}
      >
        <span ref={label} className="text-[7px] font-semibold uppercase tracking-[0.2em] text-ivory" />
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[97] h-[5px] w-[5px] rounded-full bg-[#fbf3e2] opacity-0 shadow-[0_0_8px_1px_rgba(240,222,184,0.55)]"
        style={{ willChange: "transform" }}
      />
    </>
  );
}
