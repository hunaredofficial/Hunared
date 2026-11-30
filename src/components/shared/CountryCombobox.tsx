"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COUNTRIES } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

/**
 * Country field matching CityCombobox look: searchable list + portal dropdown.
 * Empty value = All Countries.
 */
export function CountryCombobox({
  value,
  onChange,
  className,
  inputClassName,
  id = "country-combobox",
  size = "md",
}: {
  /** ISO country code or "" for all */
  value: string;
  onChange: (code: string) => void;
  className?: string;
  inputClassName?: string;
  id?: string;
  size?: "sm" | "md" | "lg";
}) {
  const selected = COUNTRIES.find((c) => c.code === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selected?.name || "");
  const [isTyping, setIsTyping] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    width: number;
    maxH: number;
    openUp: boolean;
  } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isTyping) setQuery(selected?.name || "");
  }, [value, selected?.name, isTyping]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (rootRef.current && rootRef.current.contains(target)) return;
      const portal = document.getElementById(`${id}-country-portal`);
      if (portal && portal.contains(target)) return;
      setOpen(false);
      setIsTyping(false);
      setQuery(selected?.name || "");
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [selected?.name, id]);

  const filtered = useMemo(() => {
    if (!isTyping || !query.trim()) return COUNTRIES;
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [isTyping, query]);

  useLayoutEffect(() => {
    if (!open || !rootRef.current) return;
    const measure = () => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const spaceBelow = window.innerHeight - r.bottom - 8;
      const spaceAbove = r.top - 8;
      const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
      const maxH = Math.min(280, openUp ? spaceAbove : spaceBelow);
      setPos({
        top: openUp ? r.top : r.bottom,
        left: r.left,
        width: r.width,
        maxH: Math.max(160, maxH),
        openUp,
      });
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [open, filtered.length, query]);

  const height =
    size === "lg" ? "h-11 sm:h-12" : size === "sm" ? "h-9" : "h-10";

  const baseStyle =
    "rounded-md border border-input bg-input/30 text-sm text-foreground shadow-none focus:ring-ring dark:bg-input/30 dark:hover:bg-input/40 [color-scheme:dark]";

  function commit(code: string, name: string) {
    onChange(code);
    setQuery(name);
    setIsTyping(false);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = query.trim().toLowerCase();
      if (!q) {
        commit("", "");
        return;
      }
      const match = filtered.find(
        (c) =>
          c.name.toLowerCase() === q || c.code.toLowerCase() === q
      );
      if (match) commit(match.code, match.name);
      else if (filtered[0]) commit(filtered[0].code, filtered[0].name);
    } else if (e.key === "Escape") {
      setOpen(false);
      setIsTyping(false);
      setQuery(selected?.name || "");
    } else if (e.key === "ArrowDown") {
      setOpen(true);
    }
  }

  const inputValue = isTyping ? query : selected?.name || "";

  const dropdown =
    open && pos && mounted
      ? createPortal(
          <div
            id={`${id}-country-portal`}
            className="fixed z-[300] rounded-lg border border-border bg-popover text-popover-foreground shadow-xl overflow-hidden"
            style={{
              left: pos.left,
              width: pos.width,
              maxHeight: pos.maxH,
              ...(pos.openUp
                ? { bottom: window.innerHeight - pos.top + 4 }
                : { top: pos.top + 4 }),
            }}
            role="listbox"
          >
            <ul
              className="overflow-y-auto overscroll-contain py-1"
              style={{ maxHeight: pos.maxH }}
            >
              <li>
                <button
                  type="button"
                  role="option"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => commit("", "")}
                  className={cn(
                    "w-full text-left px-3 py-2.5 text-sm hover:bg-accent hover:text-accent-foreground",
                    !value && "bg-accent/50 text-foreground font-medium"
                  )}
                >
                  All Countries
                </button>
              </li>
              {filtered.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    role="option"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commit(c.code, c.name)}
                    className={cn(
                      "w-full text-left px-3 py-2.5 text-sm hover:bg-accent hover:text-accent-foreground",
                      value === c.code &&
                        "bg-accent/50 text-foreground font-medium"
                    )}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
              {filtered.length === 0 ? (
                <li className="px-3 py-2.5 text-sm text-muted-foreground">
                  No countries found
                </li>
              ) : null}
            </ul>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          value={inputValue}
          placeholder="All Countries"
          onChange={(e) => {
            setIsTyping(true);
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full pr-9 pl-3.5 focus:outline-none focus:ring-2 cursor-text",
            height,
            baseStyle,
            inputClassName
          )}
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground opacity-50 transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </div>
      {dropdown}
    </div>
  );
}
