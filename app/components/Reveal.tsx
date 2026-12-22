"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type RefObject } from "react";

/*
 * Scroll reveal: a section fades up as it scrolls into view; with `stagger`, its
 * children come in one after another. The CSS lives in globals.css.
 *
 * Each element arms itself in its own effect, which runs only after React has
 * hydrated that element. Touching the DOM any earlier (a page-wide script does,
 * because page content streams in and hydrates after the layout) makes React
 * report a server/client attribute mismatch.
 *
 * - Content shows without JavaScript: nothing is hidden until data-reveal-armed is set.
 * - What is already on screen is shown at once, with no flicker.
 * - Off for people who ask for reduced motion.
 */

let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute("data-shown", "");
        observer?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  return observer;
}

/** Reveals the element behind `ref`. It must carry data-reveal or data-reveal-stagger. */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) el.setAttribute("data-shown", "");
    el.setAttribute("data-reveal-armed", "");
    if (el.hasAttribute("data-shown")) return;
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, [ref]);
}

type RevealProps = (ComponentPropsWithoutRef<"div"> & { as?: "div" }) | (ComponentPropsWithoutRef<"ul"> & { as: "ul" });

/** A div (or ul) that fades in on scroll. `stagger` brings its children in one by one. */
export default function Reveal({ as = "div", stagger = false, ...props }: RevealProps & { stagger?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const mark = stagger ? { "data-reveal-stagger": "" } : { "data-reveal": "" };
  if (as === "ul") return <ul ref={ref as RefObject<HTMLUListElement>} {...mark} {...(props as ComponentPropsWithoutRef<"ul">)} />;
  return <div ref={ref as RefObject<HTMLDivElement>} {...mark} {...(props as ComponentPropsWithoutRef<"div">)} />;
}
