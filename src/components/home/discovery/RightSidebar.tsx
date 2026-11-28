"use client";

import Link from "next/link";
import {
  Briefcase,
  Building2,
  ChevronRight,
  GraduationCap,
  ShoppingBag,
} from "lucide-react";
import { DailyPuzzleWidget } from "@/components/mindspace/DailyPuzzleWidget";
import type { FeedSidebarData } from "@/lib/home/feed";

const PUZZLES = [
  { id: "sumbreak", name: "Sumbreak", meta: "Merge numbers", color: "bg-sky-500" },
  { id: "memory", name: "Memory Match", meta: "Focus game", color: "bg-orange-500" },
  { id: "words", name: "Word Search", meta: "Find words", color: "bg-amber-500" },
  { id: "sudoku", name: "Sudoku", meta: "Logic grid", color: "bg-rose-500" },
];

export function RightSidebar({ data }: { data: FeedSidebarData }) {
  return (
    <div className="space-y-3 sticky top-16">
      {/* Today's puzzles — LinkedIn games style */}
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <div className="px-4 pt-4 pb-2">
          <h3 className="text-base font-semibold">Today&apos;s puzzles</h3>
        </div>
        <ul>
          {PUZZLES.map((p) => (
            <li key={p.id}>
              <Link
                href={`/mindspace?game=${p.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition"
              >
                <span
                  className={`h-10 w-10 rounded-lg ${p.color} text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm`}
                >
                  {p.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.meta}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </Link>
            </li>
          ))}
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

      <DailyPuzzleWidget />

      {data.jobs.length > 0 && (
        <Section
          title="Trending jobs"
          href="/jobs"
          icon={Briefcase}
          items={data.jobs.map((j) => ({
            id: j.id,
            title: j.job_title ?? j.title,
            sub: j.company_name ?? j.country ?? "Job",
            href: `/jobs/${j.id}`,
          }))}
        />
      )}

      {data.companies.length > 0 && (
        <Section
          title="Companies hiring"
          href="/companies"
          icon={Building2}
          items={data.companies.map((c) => ({
            id: c.id,
            title: c.name,
            sub: c.city ?? c.industry ?? "Company",
            href: c.slug ? `/companies/${c.slug}` : "/companies",
          }))}
        />
      )}

      {data.listings.length > 0 && (
        <Section
          title="Featured business"
          href="/business"
          icon={ShoppingBag}
          items={data.listings.map((l) => ({
            id: l.id,
            title: l.title,
            sub: l.city ?? l.category ?? "Listing",
            href: `/business/${l.id}`,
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
            sub: a.category ?? "Article",
            href: `/articles/${a.id}`,
          }))}
        />
      )}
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
  items: { id: string; title: string; sub: string; href: string }[];
}) {
  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-primary" />
          {title}
        </h3>
        <Link href={href} className="text-xs font-medium text-primary hover:underline">
          See all
        </Link>
      </div>
      <ul className="px-2 pb-2">
        {items.slice(0, 4).map((it) => (
          <li key={it.id}>
            <Link
              href={it.href}
              className="block rounded-lg px-2 py-2 hover:bg-muted/50 transition"
            >
              <p className="text-sm font-medium line-clamp-1">{it.title}</p>
              <p className="text-[11px] text-muted-foreground line-clamp-1">{it.sub}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
