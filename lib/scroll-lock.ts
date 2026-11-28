/**
 * Shared, re-entrant page scroll lock for overlays (mobile menu, chat drawer).
 * Locks <html> (not just <body>) so mobile browsers don't jump, compensates for the
 * desktop scrollbar width to avoid layout shift, and tells the smooth-scroll engine
 * (Lenis) to pause via a window event.
 */
let locks = 0;

export function lockScroll() {
  if (typeof document === "undefined") return;
  if (locks++ > 0) return;
  const html = document.documentElement;
  const gap = window.innerWidth - html.clientWidth;
  html.style.overflow = "hidden";
  if (gap > 0) html.style.paddingRight = `${gap}px`;
  window.dispatchEvent(new Event("scroll-lock"));
}

export function unlockScroll() {
  if (typeof document === "undefined" || locks === 0) return;
  if (--locks > 0) return;
  const html = document.documentElement;
  html.style.overflow = "";
  html.style.paddingRight = "";
  window.dispatchEvent(new Event("scroll-unlock"));
}
