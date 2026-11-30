"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Briefcase,
  CheckCheck,
  CreditCard,
  ExternalLink,
  Info,
  Package,
  Tag,
  Trash2,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  categoryForType,
  CATEGORY_META,
  type NotifCategory,
} from "@/lib/notificationPrefs";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  entity_type: "job" | "listing" | "order" | "article" | null;
  entity_id: string | null;
  is_read: boolean;
  created_at: string;
};

type FilterKey = "all" | NotifCategory;

const FILTERS: { key: FilterKey; label: string; icon: typeof Bell }[] = [
  { key: "all", label: "All", icon: Bell },
  { key: "jobs", label: "Jobs", icon: Briefcase },
  { key: "market", label: "Business", icon: Tag },
  { key: "orders", label: "Orders", icon: Package },
  { key: "subscription", label: "Subscription", icon: CreditCard },
  { key: "system", label: "System", icon: Info },
];

function formatRelative(iso: string) {
  try {
    const d = new Date(iso).getTime();
    const diff = Math.max(0, Date.now() - d);
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    const days = Math.floor(h / 24);
    if (days < 7) return `${days}d`;
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function entityHref(n: Notification): string | null {
  if (!n.entity_id || !n.entity_type) return null;
  if (n.entity_type === "job") return `/jobs/${n.entity_id}`;
  if (n.entity_type === "listing") return `/business/${n.entity_id}`;
  if (n.entity_type === "order") return `/dashboard/business/orders`;
  if (n.entity_type === "article") return `/articles/${n.entity_id}`;
  return null;
}

export function NotificationsCenter() {
  const { isSignedIn, isLoaded } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");

  const load = useCallback(async () => {
    if (!isSignedIn) {
      setItems([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setItems(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch (e: unknown) {
      toast.error((e as Error).message || "Could not load notifications");
    } finally {
      setLoading(false);
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (!isLoaded) return;
    load();
  }, [isLoaded, load]);

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter(
      (n) => categoryForType(n.type, n.title, n.body) === filter
    );
  }, [items, filter]);

  const counts = useMemo(() => {
    const c: Record<FilterKey, number> = {
      all: items.length,
      jobs: 0,
      market: 0,
      orders: 0,
      subscription: 0,
      system: 0,
    };
    for (const n of items) {
      const cat = categoryForType(n.type, n.title, n.body);
      c[cat] += 1;
    }
    return c;
  }, [items]);

  async function markRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      toast.error("Could not mark as read");
      return;
    }
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    window.dispatchEvent(new Event("hunared-notif-refresh"));
  }

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (!res.ok) {
      toast.error("Could not mark all as read");
      return;
    }
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    toast.success("All notifications marked as read");
    window.dispatchEvent(new Event("hunared-notif-refresh"));
  }

  async function remove(id: string) {
    const res = await fetch("/api/notifications", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      toast.error("Could not delete");
      return;
    }
    const wasUnread = items.find((n) => n.id === id && !n.is_read);
    setItems((prev) => prev.filter((n) => n.id !== id));
    if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    window.dispatchEvent(new Event("hunared-notif-refresh"));
  }

  if (isLoaded && !isSignedIn) {
    return (
      <div className="mx-auto w-full max-w-2xl px-3 sm:px-4 py-8">
        <div className="rounded-xl border border-border bg-card p-10 text-center shadow-sm">
          <Bell className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <h1 className="text-xl font-semibold mb-2">Notifications</h1>
          <p className="text-sm text-muted-foreground mb-4">
            Sign in to see your notifications.
          </p>
          <Button asChild>
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-3 sm:px-4 pt-4 sm:pt-6 pb-16">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {unreadCount > 0
              ? `${unreadCount} unread`
              : "You are all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => void markAllRead()}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Category chips — LinkedIn style */}
      <div className="sticky top-14 z-10 -mx-3 sm:mx-0 px-3 sm:px-0 py-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border/60 mb-3">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTERS.map(({ key, label, icon: Icon }) => {
            const active = filter === key;
            const n = counts[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors shrink-0",
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                {label}
                {n > 0 ? (
                  <span className="text-xs opacity-80 tabular-nums">
                    {n}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Loading…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center shadow-sm">
          <Bell className="h-9 w-9 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">
            {filter === "all"
              ? "No notifications yet"
              : `No ${
                  FILTERS.find((f) => f.key === filter)?.label ?? filter
                } notifications`}
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((n) => {
            const href = entityHref(n);
            const cat = categoryForType(n.type, n.title, n.body);
            const CatIcon =
              FILTERS.find((f) => f.key === cat)?.icon ?? Info;
            const CardInner = (
              <>
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
                    !n.is_read ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                  )}
                >
                  <CatIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        "text-sm leading-snug",
                        !n.is_read
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/90"
                      )}
                    >
                      {n.title}
                    </p>
                    <span className="text-[11px] text-muted-foreground shrink-0 tabular-nums">
                      {formatRelative(n.created_at)}
                    </span>
                  </div>
                  {n.body ? (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {n.body}
                    </p>
                  ) : null}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground/80">
                      {FILTERS.find((f) => f.key === cat)?.label ??
                        CATEGORY_META[cat]?.label}
                    </span>
                    {href ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary">
                        View
                        <ExternalLink className="h-3 w-3" />
                      </span>
                    ) : null}
                  </div>
                </div>
              </>
            );

            return (
              <li
                key={n.id}
                className={cn(
                  "rounded-xl border border-border bg-card shadow-sm overflow-hidden",
                  !n.is_read && "border-primary/25 bg-primary/[0.04]"
                )}
              >
                <div className="flex gap-3 p-3.5 sm:p-4">
                  {href ? (
                    <Link
                      href={href}
                      onClick={() => {
                        if (!n.is_read) void markRead(n.id);
                      }}
                      className="flex min-w-0 flex-1 gap-3 hover:opacity-95"
                    >
                      {CardInner}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 gap-3 text-left"
                      onClick={() => {
                        if (!n.is_read) void markRead(n.id);
                      }}
                    >
                      {CardInner}
                    </button>
                  )}
                  <div className="flex flex-col gap-1 shrink-0">
                    {!n.is_read && (
                      <button
                        type="button"
                        title="Mark read"
                        onClick={() => void markRead(n.id)}
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground inline-flex items-center justify-center"
                      >
                        <CheckCheck className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => void remove(n.id)}
                      className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive inline-flex items-center justify-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
