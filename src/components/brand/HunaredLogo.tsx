"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg" | "xl";

const ICON_PX: Record<Size, number> = {
  sm: 28,
  md: 34,
  lg: 40,
  xl: 52,
};

const WORDMARK_CLASS: Record<Size, string> = {
  sm: "text-lg sm:text-xl",
  md: "text-[22px] sm:text-[26px]",
  lg: "text-[26px] sm:text-[30px]",
  xl: "text-[30px] sm:text-[34px]",
};

const MARK_SRC = "/assets/logos/hunared-mark.png?v=20261117gold";

/**
 * Hunared brand mark + wordmark.
 * Vertically centered: flex align-items center + optical nudge on wordmark
 * (glyphs without descenders sit high — subtle translateY balances the mark).
 */
export function HunaredLogo({
  href = "/",
  size = "md",
  className,
  asLink = true,
  showWordmark = true,
  showIcon = true,
}: {
  href?: string;
  size?: Size;
  className?: string;
  asLink?: boolean;
  showWordmark?: boolean;
  showIcon?: boolean;
}) {
  const px = ICON_PX[size];

  const content = (
    <span
      className={cn(
        // Single flex row: true vertical center of mark + wordmark
        "group/logo inline-flex flex-row items-center justify-start gap-2.5 sm:gap-3 shrink-0",
        className
      )}
    >
      {showIcon && (
        <span
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center",
            "transition-transform duration-400 ease-out",
            "group-hover/logo:scale-[1.06]"
          )}
          style={{ width: px, height: px }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[-12%] rounded-[22%] opacity-35 blur-[8px] transition-all duration-400 group-hover/logo:opacity-60 group-hover/logo:blur-[10px]"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(253,196,21,0.55) 0%, transparent 70%)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MARK_SRC}
            alt=""
            width={px}
            height={px}
            className={cn(
              // block removes baseline gap that lifts text relative to the image
              "relative z-[1] block h-full w-full object-contain rounded-[18%]",
              "drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]",
              "transition-[filter] duration-400",
              "group-hover/logo:drop-shadow-[0_2px_10px_rgba(253,196,21,0.45)]"
            )}
            style={{ width: px, height: px }}
            decoding="async"
          />
        </span>
      )}

      {showWordmark && (
        <span
          className={cn(
            // Optical vertical balance with the mark (text was reading slightly high)
            "hunared-wordmark relative inline-flex items-center leading-none select-none",
            "font-bold tracking-tight",
            "transition-transform duration-400 ease-out",
            "group-hover/logo:translate-x-[1.5px]",
            WORDMARK_CLASS[size]
          )}
        >
          <span className="hunared-wordmark-text">Hunared</span>
        </span>
      )}
    </span>
  );

  function goHome(e: React.MouseEvent<HTMLAnchorElement>) {
    if (typeof window === "undefined") return;
    const path = window.location.pathname;
    if (path === "/" || path === "") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!asLink) {
    return (
      <span className="inline-flex items-center" aria-label="Hunared">
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      onClick={goHome}
      className="inline-flex items-center shrink-0"
      aria-label="Hunared home"
    >
      {content}
    </Link>
  );
}
