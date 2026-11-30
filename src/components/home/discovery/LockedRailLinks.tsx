"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const TOP_GAP = 80; // ~ top-20 — clear space under fixed header

const RAIL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/help", label: "Help Center" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
  { href: "/jobs", label: "Jobs" },
  { href: "/business", label: "Business" },
  { href: "/companies", label: "Companies" },
  { href: "/candidates", label: "Talent" },
  { href: "/education", label: "Learning" },
  { href: "/mindspace", label: "MindSpace" },
];

/**
 * Scrolls with the page until it reaches the header gap, then locks fixed
 * so further scroll does not move it up.
 */
export function LockedRailLinks() {
  const anchorRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(false);
  const [box, setBox] = useState({ left: 0, width: 0, height: 0 });

  useEffect(() => {
    const measure = () => {
      const anchor = anchorRef.current;
      const el = boxRef.current;
      if (!anchor || !el) return;

      const a = anchor.getBoundingClientRect();
      const b = el.getBoundingClientRect();

      // Prefer live width from anchor (column width)
      const width = a.width || b.width;
      const left = a.left;

      // Lock when the natural position would go above TOP_GAP
      const shouldLock = a.top <= TOP_GAP;
      setLocked(shouldLock);
      setBox({ left, width, height: b.height || el.offsetHeight });
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (boxRef.current) ro.observe(boxRef.current);
    if (anchorRef.current) ro.observe(anchorRef.current);

    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      {/* Anchor marks the natural flow position in the right column */}
      <div ref={anchorRef} className="w-full">
        {/* Spacer when locked so layout does not jump */}
        {locked ? <div style={{ height: box.height || 72 }} aria-hidden /> : null}

        <div
          ref={boxRef}
          className="px-2 pt-3 pb-3 rounded-lg border border-border/40 bg-background/95 shadow-sm backdrop-blur-sm"
          style={
            locked
              ? {
                  position: "fixed",
                  top: TOP_GAP,
                  left: box.left,
                  width: box.width,
                  zIndex: 30,
                }
              : undefined
          }
        >
          <nav
            aria-label="Site"
            className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-[11px] text-muted-foreground justify-center text-center leading-relaxed"
          >
            {RAIL_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="hover:text-primary hover:underline underline-offset-2"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="mt-2 text-center text-[11px] text-muted-foreground/80">
            Hunared © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </>
  );
}
