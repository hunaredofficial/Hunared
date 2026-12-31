"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  loadNotificationPrefs,
  isTypeEnabled,
  type NotificationPrefs,
} from "@/lib/notificationPrefs";

type NotifRow = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
};

/**
 * Header notifications — badge + opens center notifications page (LinkedIn-style).
 */
export function NotificationsHeaderIcon({
  className,
  asLink = true,
}: {
  className?: string;
  /** When false, render icon only (parent provides the link) */
  asLink?: boolean;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  const pathname = usePathname();
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [items, setItems] = useState<NotifRow[]>([]);

  useEffect(() => {
    setPrefs(loadNotificationPrefs());
    const onPrefs = () => setPrefs(loadNotificationPrefs());
    window.addEventListener("hunared-notif-prefs", onPrefs);
    window.addEventListener("storage", onPrefs);
    return () => {
      window.removeEventListener("hunared-notif-prefs", onPrefs);
      window.removeEventListener("storage", onPrefs);
    };
  }, []);

  const load = useCallback(() => {
    if (!isSignedIn) return;
    void fetch("/api/notifications?unreadOnly=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.notifications) setItems(j.notifications as NotifRow[]);
      })
      .catch(() => {});
  }, [isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) {
      setItems([]);
      return;
    }
    load();
    const t = window.setInterval(load, 15000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("hunared-notif-refresh", load);
    const onVis = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("hunared-notif-refresh", load);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isSignedIn, load]);

  // Always show Bell icon (signed-out included). Badge only when signed in.
  if (prefs && prefs.showHeaderBell === false && isSignedIn) return null;

  const count =
    isSignedIn
      ? items.filter((n) =>
          prefs ? isTypeEnabled(prefs, n.type, n.title, n.body) : true
        ).length
      : 0;

  const active =
    isSignedIn &&
    (pathname === "/notifications" ||
      pathname.startsWith("/notifications/") ||
      pathname === "/dashboard/notifications");

  const href = isSignedIn ? "/notifications" : "/sign-in";

  const inner = (
    <>
      <Bell className="h-5 w-5" />
      {isSignedIn && count > 0 && !prefs?.silenceAll && (
        <span
          className={cn(
            "absolute -top-0.5 -right-0.5 min-w-[1.05rem] h-[1.05rem] px-0.5",
            "rounded-full bg-primary text-[10px] font-bold leading-none",
            "text-primary-foreground flex items-center justify-center"
          )}
        >
          {count > 99 ? "99+" : count > 9 ? "9+" : count}
        </span>
      )}
    </>
  );

  const classes = cn(
    "relative inline-flex h-8 w-8 items-center justify-center rounded-lg",
    "text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors",
    active && "text-primary",
    className
  );

  if (!asLink) {
    return <span className={classes}>{inner}</span>;
  }

  return (
    <Link
      href={href}
      title="Notifications"
      aria-label={
        count > 0 ? `Notifications, ${count} unread` : "Notifications"
      }
      className={classes}
    >
      {inner}
    </Link>
  );
}
