"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Briefcase,
  Building2,
  ChevronRight,
  GraduationCap,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { DailyPuzzleWidget } from "@/components/mindspace/DailyPuzzleWidget";
import { FollowButton } from "@/components/shared/FollowButton";
import type { FeedSidebarData } from "@/lib/home/feed";
import { useAuth } from "@clerk/nextjs";

const PUZZLES = [
  { id: "sumbreak", name: "Sumbreak", meta: "Merge numbers", color: "bg-gradient-to-br from-sky-500 to-blue-600" },
  { id: "memory", name: "Memory Match", meta: "Focus game", color: "bg-gradient-to-br from-orange-500 to-amber-600" },
  { id: "words", name: "Word Search", meta: "Find words", color: "bg-gradient-to-br from-amber-500 to-yellow-600" },
  { id: "sudoku", name: "Sudoku", meta: "Logic grid", color: "bg-gradient-to-br from-rose-500 to-pink-600" },
  { id: "colors", name: "Color Match", meta: "Match colors", color: "bg-gradient-to-br from-emerald-500 to-green-600" },
  { id: "trivia", name: "Quick Trivia", meta: "Knowledge", color: "bg-gradient-to-br from-cyan-500 to-sky-600" },
];

type SavedRow = { id?: string; title?: string; item_type?: string; href?: string };

export function RightSidebar({ data }: { data: FeedSidebarData }) {
  const { isSignedIn } = useAuth();
  const [saved, setSaved] = useState<SavedRow[]>([]);

  useEffect(() => {
    if (!isSignedIn) return;
    let alive = true;
    fetch("/api/saved")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        const items = (d.items ?? d.saved ?? []).slice(0, 4);
        setSaved(
          items.map((it: Record<string, unknown>) => ({
            id: String(it.id ?? it.item_id ?? ""),
            title: String(it.title ?? it.job_title ?? it.name ?? "Saved item"),
            item_type: String(it.item_type ?? it.type ?? ""),
            href:
              it.item_type === "job" || it.type === "job"
                ? `/jobs/${it.item_id ?? it.id}`
                : it.item_type === "listing" || it.type === "listing"
                  ? `/business/${it.item_id ?? it.id}`
                  : "/dashboard/saved",
          }))
        );
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [isSignedIn]);

  return (
    <div className="space-y-3 sticky top-16">
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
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
                  className={`h-10 w-10 rounded-lg ${p.color} text-white text-sm font-bold flex items-center justify-center shrink-0 shadow-sm`}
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
          <Link href="/mindspace" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Explore all games
          </Link>
        </div>
      </div>

      <DailyPuzzleWidget />

      {/* Follow suggestions */}
      {data.companies.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <h3 className="text-sm font-semibold">Suggested for you</h3>
            <p className="text-[11px] text-muted-foreground">Companies you may want to follow</p>
          </div>
          <ul className="divide-y divide-border/40">
            {data.companies.slice(0, 3).map((c) => (
              <li key={c.id} className="px-4 py-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted border border-border/40 flex items-center justify-center shrink-0 overflow-hidden">
                  {c.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.logo_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={c.slug ? `/companies/${c.slug}` : "/companies"}
                    className="text-sm font-semibold hover:underline line-clamp-1"
                  >
                    {c.name}
                  </Link>
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    {c.industry ?? c.country ?? "Company"}
                  </p>
                </div>
                <FollowButton targetType="company" targetId={c.id} className="h-7 text-xs shrink-0" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Saved */}
      {isSignedIn && (
        <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Bookmark className="h-3.5 w-3.5 text-primary" />
              Saved
            </h3>
            <Link href="/dashboard/saved" className="text-xs font-medium text-primary hover:underline">
              See all
            </Link>
          </div>
          {saved.length === 0 ? (
            <p className="px-4 pb-4 text-xs text-muted-foreground">
              Save jobs and listings to see them here.
            </p>
          ) : (
            <ul className="px-2 pb-2">
              {saved.map((s, idx) => (
                <li key={s.id || idx}>
                  <Link
                    href={s.href || "/dashboard/saved"}
                    className="block rounded-lg px-2 py-2 hover:bg-muted/50 transition"
                  >
                    <p className="text-sm font-medium line-clamp-1">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground capitalize">
                      {s.item_type || "saved"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {data.jobs.length > 0 && (
        <Section
          title="For you · Jobs"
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

      {data.listings.length > 0 && (
        <Section
          title="Business picks"
          href="/business"
          icon={ShoppingBag}
          items={data.listings.map((l) => ({
            id: l.id,
            title: l.title,
            sub: l.category ?? "Listing",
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
            <Link href={it.href} className="block rounded-lg px-2 py-2 hover:bg-muted/50 transition">
              <p className="text-sm font-medium line-clamp-1">{it.title}</p>
              <p className="text-[11px] text-muted-foreground line-clamp-1">{it.sub}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
