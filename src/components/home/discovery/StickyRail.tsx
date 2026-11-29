"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * LinkedIn-style rail:
 * - Moves up with the page as you scroll
 * - Then stops (sticky) so the bottom (info links) stays in view
 * - Center column keeps scrolling independently
 *
 * When the rail is taller than the viewport, top becomes negative so the
 * sticky constraint pins the bottom of the rail rather than the top.
 */
export function StickyRail({
  children,
  className = "",
  headerOffset = 64,
}: {
  children: ReactNode;
  className?: string;
  /** Space reserved for site header (px) */
  headerOffset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(headerOffset);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const h = el.offsetHeight;
      const vh = window.innerHeight;
      // If taller than available space, allow scroll-up until bottom sits in view
      if (h > vh - headerOffset) {
        setTop(vh - h - 8);
      } else {
        setTop(headerOffset);
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [headerOffset]);

  return (
    <div
      ref={ref}
      className={`sticky self-start z-[1] ${className}`.trim()}
      style={{ top }}
    >
      {children}
    </div>
  );
}
