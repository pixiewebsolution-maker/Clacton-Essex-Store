"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Gently fades content in as it scrolls into view. With `stagger`, each direct child fades in
 * separately (use it on grids), one after another if several appear together.
 *
 * Content is visible by default. Only items below the screen are hidden until they're reached, so
 * nothing is ever lost if scripts fail, and the first screen appears straight away.
 */
export function Reveal({
  children,
  className,
  stagger,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: boolean;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = (stagger ? Array.from(el.children) : [el]) as HTMLElement[];
    const waiting = targets.filter((t) => !t.dataset.reveal && t.getBoundingClientRect().top > window.innerHeight);
    if (!waiting.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, i) => {
            const t = target as HTMLElement;
            t.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 70}ms`);
            t.dataset.reveal = "in";
            io.unobserve(t);
          });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    waiting.forEach((t) => {
      t.dataset.reveal = "wait";
      io.observe(t);
    });

    // Next.js can keep a page after the visitor leaves it, so never leave anything hidden
    return () => {
      io.disconnect();
      waiting.forEach((t) => {
        if (t.dataset.reveal === "wait") delete t.dataset.reveal;
      });
    };
  }, [stagger]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
