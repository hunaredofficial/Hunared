"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  LayoutDashboard,
  MessageSquare,
  ShoppingBag,
  UserRound,
  Users,
  BookOpen,
  GraduationCap,
  Settings,
} from "lucide-react";
import { useAuth, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

export const QUICK_ACCESS_CATALOG = [
  { id: "dashboard", href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  { id: "saved", href: "/dashboard/saved", label: "Saved", icon: Bookmark },
  { id: "listings", href: "/dashboard/posts", label: "My Posts", icon: ShoppingBag },
  { id: "jobs", href: "/dashboard/posts", label: "My Job Posts", icon: Briefcase },
  { id: "companies", href: "/companies", label: "Companies", icon: Building2 },
  { id: "talent", href: "/candidates", label: "Talent", icon: UserRound },
  { id: "following", href: "/following", label: "Following", icon: Users },
  { id: "messages", href: "/messages", label: "Messages", icon: MessageSquare },
  { id: "notifications", href: "/notifications", label: "Notifications", icon: Bell },
  { id: "resources", href: "/education/resources", label: "Resources", icon: BookOpen },
  { id: "learning", href: "/education", label: "Learning", icon: GraduationCap },
  { id: "settings", href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

const DEFAULT_IDS = [
  "dashboard",
  "saved",
  "listings",
  "companies",
  "notifications",
];

const LS_QUICK = "hunared_quick_access";
const LS_COVER = "hunared_profile_cover";

export function LeftSidebar() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const name = user?.fullName || user?.firstName || "Guest";
  const avatar = user?.imageUrl;
  const [ids, setIds] = useState<string[]>(DEFAULT_IDS);
  const [cover, setCover] = useState<string>("");

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(LS_QUICK);
        if (raw) {
          const parsed = JSON.parse(raw) as string[];
          if (Array.isArray(parsed) && parsed.length) setIds(parsed);
        }
        const c = localStorage.getItem(LS_COVER);
        setCover(c || "");
      } catch {
        /* ignore */
      }
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener("hunared:quick-access", load);
    window.addEventListener("hunared:profile-cover", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("hunared:quick-access", load);
      window.removeEventListener("hunared:profile-cover", load);
    };
  }, []);

  const links = ids
    .map((id) => QUICK_ACCESS_CATALOG.find((x) => x.id === id))
    .filter(Boolean) as (typeof QUICK_ACCESS_CATALOG)[number][];

  return (
    <div className="space-y-3 h-fit">
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <div
          className="h-16 relative overflow-hidden bg-cover bg-center"
          style={
            cover
              ? { backgroundImage: `url(${cover})` }
              : undefined
          }
        >
          {!cover && (
            <>
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(125deg, #0f172a 0%, #1e3a5f 32%, #1d4ed8 58%, #b45309 82%, #f59e0b 100%)",
                }}
              />
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  background:
                    "radial-gradient(ellipse 80% 120% at 15% 20%, rgba(253,196,21,0.45), transparent 55%), radial-gradient(ellipse 70% 100% at 90% 80%, rgba(59,130,246,0.5), transparent 50%)",
                }}
              />
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(255,255,255,0.06) 6px, rgba(255,255,255,0.06) 7px)",
                }}
              />
            </>
          )}
        </div>
        <div className="px-4 pb-4 -mt-7">
          <div className="h-14 w-14 rounded-full border-2 border-card bg-muted overflow-hidden mb-2 shadow-sm">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-700/80 to-slate-900/90">
                <UserRound className="h-7 w-7 text-slate-300" strokeWidth={1.75} />
              </div>
            )}
          </div>
          {isSignedIn ? (
            <>
              <p className="text-sm font-semibold truncate">{name}</p>
              <Link href="/dashboard/profile" className="text-xs text-primary hover:underline">
                View profile
              </Link>
            </>
          ) : (
            <Link href="/sign-in" className="text-sm font-semibold text-primary hover:underline">
              Sign in to personalize
            </Link>
          )}
        </div>
      </div>

      <nav className="rounded-xl border border-border/50 bg-card shadow-sm p-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Quick access
          </p>
          {isSignedIn ? (
            <Link
              href="/dashboard/profile#quick-access"
              className="text-[10px] font-medium text-primary hover:underline"
            >
              Customize
            </Link>
          ) : null}
        </div>
        <ul className="space-y-0.5">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground",
                    "hover:bg-muted/60 hover:text-foreground transition"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
