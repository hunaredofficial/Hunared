"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { FeedCard } from "./FeedCard";
import { PremiumAdSlot } from "@/components/ads/PremiumAdSlot";
import { cn } from "@/lib/utils";
import type { FeedItem } from "@/lib/home/feed";
import Link from "next/link";

const FILTERS: {
  id: "all" | "job" | "listing" | "article" | "following";
  label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "following", label: "Following" },
  { id: "job", label: "Jobs" },
  { id: "listing", label: "Business" },
  { id: "article", label: "Learning" },
];

export function DiscoveryFeedClient({
  initialItems,
  initialCursor,
}: {
  initialItems: FeedItem[];
  initialCursor: string | null;
}) {
  const [type, setType] = useState<"all" | "job" | "listing" | "article" | "following">("all");
  const [items, setItems] = useState<FeedItem[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [switching, setSwitching] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const load = useCallback(
    async (opts: {
      type: typeof type;
      cursor: string | null;
      append: boolean;
    }) => {
      const q = new URLSearchParams({ type: opts.type, limit: "12" });
      if (opts.cursor) q.set("cursor", opts.cursor);
      const res = await fetch(`/api/feed?${q.toString()}`);
      const data = (await res.json()) as {
        items: FeedItem[];
        nextCursor: string | null;
      };
      setItems((prev) =>
        opts.append ? [...prev, ...(data.items ?? [])] : data.items ?? []
      );
      setCursor(data.nextCursor ?? null);
    },
    []
  );

  async function onFilter(next: typeof type) {
    if (next === type) return;
    setType(next);
    setSwitching(true);
    try {
      await load({ type: next, cursor: null, append: false });
    } finally {
      setSwitching(false);
    }
  }

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries[0]?.isIntersecting;
        if (!hit || !cursor || loadingRef.current) return;
        loadingRef.current = true;
        setLoading(true);
        load({ type, cursor, append: true })
          .catch(() => null)
          .finally(() => {
            loadingRef.current = false;
            setLoading(false);
          });
      },
      { rootMargin: "240px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [cursor, type, load]);

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onFilter(f.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
              type === f.id
                ? "border-primary/50 bg-primary/15 text-foreground shadow-sm"
                : "border-border/60 bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {f.label}
          </button>
        ))}
        <Link
          href="/mindspace"
          className="shrink-0 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition"
        >
          MindSpace
        </Link>
      </div>

      {switching ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 p-10 text-center">
          <p className="text-sm font-medium">
            {type === "following" ? "No posts from people you follow" : "Nothing in this filter yet"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {type === "following"
              ? "Follow members from community posts to build this feed."
              : "Try All, or explore Jobs and Business pages."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={item.id}>
              <FeedCard item={item} />
              {i === 4 ? (
                <div className="my-3">
                  <PremiumAdSlot slotId="homepage_mid" />
                </div>
              ) : null}
            </div>
          ))}
          <div ref={sentinelRef} className="h-8 flex items-center justify-center">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : !cursor ? (
              <span className="text-xs text-muted-foreground">You&apos;re caught up</span>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
