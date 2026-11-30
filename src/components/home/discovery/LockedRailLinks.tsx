"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const TOP_GAP = 80; // space under fixed header

const RAIL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/dashboard/premium-ads", label: "Advertisement" },
  { href: "/terms", label: "Terms of Services" },
  { href: "/agent", label: "Agent" },
  { href: "/help", label: "Help Center" },
  { href: "/contact", label: "Contact" },
];

/**
 * Moves up with scroll until it reaches the header gap, then locks fixed
 * so further scrolling does not move it up.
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
      const width = a.width || b.width;
      const left = a.left;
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
    <div ref={anchorRef} className="w-full">
      {locked ? <div style={{ height: box.height || 80 }} aria-hidden /> : null}

      <div
        ref={boxRef}
        className="px-3 pt-3 pb-3 rounded-lg border border-border/40 bg-background/95 shadow-sm backdrop-blur-sm"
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

        <div className="mt-2 flex items-center justify-center gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/logos/hunared-mark.png?v=20261117gold"
            alt=""
            width={14}
            height={14}
            className="h-3.5 w-3.5 object-contain opacity-90"
          />
          <p className="text-[11px] text-muted-foreground/90">
            Hunared © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
