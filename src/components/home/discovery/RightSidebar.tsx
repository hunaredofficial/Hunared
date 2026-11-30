"use client";

import Link from "next/link";
import {
  Briefcase,
  Building2,
  ChevronRight,
  GraduationCap,
  ShoppingBag,
} from "lucide-react";
import type { FeedSidebarData } from "@/lib/home/feed";
import {
  IconSumbreak,
  IconMemory,
  IconWords,
  IconSudoku,
} from "@/components/mindspace/PuzzleIcons";

const PUZZLES = [
  {
    id: "sumbreak",
    name: "Sumbreak",
    meta: "Merge numbers",
    Icon: IconSumbreak,
  },
  {
    id: "memory",
    name: "Memory Match",
    meta: "Focus game",
    Icon: IconMemory,
  },
  {
    id: "words",
    name: "Word Search",
    meta: "Find words",
    Icon: IconWords,
  },
  {
    id: "sudoku",
    name: "Sudoku",
    meta: "Logic grid",
    Icon: IconSudoku,
  },
];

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

export function RightSidebar({ data }: { data: FeedSidebarData }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <div className="px-4 pt-4 pb-2">
          <h3 className="text-base font-semibold">Today&apos;s puzzles</h3>
        </div>
        <ul>
          {PUZZLES.map((p) => {
            const Icon = p.Icon;
            return (
              <li key={p.id}>
                <Link
                  href={`/mindspace?game=${p.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition"
                >
                  <span className="h-11 w-11 shrink-0 rounded-[10px] overflow-hidden shadow-sm ring-1 ring-black/5">
                    <Icon className="h-11 w-11" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.meta}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-border/40 px-4 py-2.5">
          <Link
            href="/mindspace"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Show more
          </Link>
        </div>
      </div>

      {data.jobs.length > 0 && (
        <Section
          title="Trending jobs"
          href="/jobs"
          icon={Briefcase}
          items={data.jobs.map((j) => ({
            id: j.id,
            title: (j as { job_title?: string; title?: string }).job_title ??
              (j as { title?: string }).title ??
              "Job",
            sub:
              (j as { company_name?: string; location?: string }).company_name ??
              (j as { location?: string }).location ??
              null,
            href: `/jobs/${j.id}`,
          }))}
        />
      )}

      {data.listings.length > 0 && (
        <Section
          title="Business picks"
          href="/business"
          icon={ShoppingBag}
          items={data.listings.map((l) => ({
            id: l.id,
            title: l.title,
            sub: l.price != null ? String(l.price) : l.city ?? null,
            href: `/business/${l.id}`,
          }))}
        />
      )}

      {data.companies.length > 0 && (
        <Section
          title="Companies"
          href="/companies"
          icon={Building2}
          items={data.companies.map((c) => ({
            id: c.id,
            title:
              (c as { name?: string; company_name?: string }).name ??
              (c as { company_name?: string }).company_name ??
              "Company",
            sub:
              (c as { industry?: string; city?: string }).industry ??
              (c as { city?: string }).city ??
              null,
            href: `/companies/${c.id}`,
          }))}
        />
      )}

      {data.articles.length > 0 && (
        <Section
          title="Learning"
          href="/education"
          icon={GraduationCap}
          items={data.articles.map((a) => ({
            id: a.id,
            title: a.title,
            sub: a.category ?? null,
            href: `/articles/${a.id}`,
          }))}
        />
      )}

      {/* Sticky under header with gap — LinkedIn-style site links */}
      <div className="sticky top-20 z-[5] -mx-1 px-2 pt-3 pb-3 rounded-lg border border-border/40 bg-background/95 shadow-sm backdrop-blur-sm">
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

      {/* Spacer: keeps sticky links active while center feed keeps scrolling */}
      <div className="h-[55vh] pointer-events-none" aria-hidden />
    </div>
  );
}

function Section({
  title,
  href,
  icon: Icon,
  items,
}: {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { id: string; title: string; sub: string | null; href: string }[];
}) {
  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          {title}
        </h3>
        <Link href={href} className="text-xs text-primary hover:underline">
          See all
        </Link>
      </div>
      <ul className="pb-2">
        {items.slice(0, 4).map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="block px-4 py-2 hover:bg-muted/50 transition"
            >
              <p className="text-sm font-medium truncate">{item.title}</p>
              {item.sub ? (
                <p className="text-xs text-muted-foreground truncate">{item.sub}</p>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
