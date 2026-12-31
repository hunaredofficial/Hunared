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
  { id: "talent", href: "/people", label: "People", icon: UserRound },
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
        <style
          dangerouslySetInnerHTML={{
            __html: [
              ".hunared-default-cover{background-color:#0b1220;background-image:radial-gradient(ellipse 90% 120% at 10% 0%,rgba(253,196,21,0.18),transparent 55%),radial-gradient(ellipse 70% 90% at 95% 100%,rgba(37,99,235,0.35),transparent 50%),radial-gradient(ellipse 50% 60% at 50% 50%,rgba(30,58,138,0.45),transparent 70%),linear-gradient(145deg,#070b14 0%,#0f1a2e 35%,#132a4a 62%,#0c1929 100%);overflow:hidden}",
              ".hunared-default-cover::before{content:'';position:absolute;inset:0;opacity:.5;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 120' fill='none'%3E%3Ccircle cx='55' cy='38' r='26' stroke='%23FDC415' stroke-opacity='0.22' stroke-width='1'/%3E%3Ccircle cx='55' cy='38' r='16' stroke='%23FDC415' stroke-opacity='0.14' stroke-width='0.8'/%3E%3Ccircle cx='330' cy='72' r='34' stroke='%2360a5fa' stroke-opacity='0.22' stroke-width='1'/%3E%3Ccircle cx='330' cy='72' r='20' stroke='%2360a5fa' stroke-opacity='0.12' stroke-width='0.8'/%3E%3Cpath d='M55 38L130 52L195 28L255 58L330 72' stroke='%23FDC415' stroke-opacity='0.28' stroke-width='1'/%3E%3Ccircle cx='130' cy='52' r='2.4' fill='%23FDC415' fill-opacity='0.55'/%3E%3Ccircle cx='195' cy='28' r='2.4' fill='%23FDC415' fill-opacity='0.45'/%3E%3Ccircle cx='255' cy='58' r='2.4' fill='%2360a5fa' fill-opacity='0.5'/%3E%3Ccircle cx='55' cy='38' r='3' fill='%23FDC415' fill-opacity='0.6'/%3E%3Ccircle cx='330' cy='72' r='3' fill='%2360a5fa' fill-opacity='0.55'/%3E%3Cpath d='M15 100Q100 68 180 92T355 82' stroke='%233b82f6' stroke-opacity='0.18' stroke-width='1.2'/%3E%3Cpath d='M30 14Q120 42 220 18T385 38' stroke='%23FDC415' stroke-opacity='0.14' stroke-width='1'/%3E%3Cg fill='%23FDC415' fill-opacity='0.14'%3E%3Ccircle cx='88' cy='88' r='1.1'/%3E%3Ccircle cx='112' cy='22' r='1.1'/%3E%3Ccircle cx='168' cy='68' r='1.1'/%3E%3Ccircle cx='238' cy='38' r='1.1'/%3E%3Ccircle cx='278' cy='96' r='1.1'/%3E%3Ccircle cx='358' cy='24' r='1.1'/%3E%3C/g%3E%3C/svg%3E\");background-size:cover;background-position:center;pointer-events:none;animation:hunared-cover-shimmer 9s ease-in-out infinite}",
              ".hunared-default-cover::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(7,11,20,0.4) 100%);pointer-events:none}",
              "@keyframes hunared-cover-shimmer{0%,100%{opacity:.4}50%{opacity:.65}}",
            ].join(""),
          }}
        />
        {/* Premium default cover; custom image when user uploaded */}
        <div className="relative h-20 overflow-hidden">
          {cover ? (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${cover})` }}
            />
          ) : (
            <div className="absolute inset-0 hunared-default-cover" aria-hidden />
          )}
        </div>
        <div className="relative z-10 px-4 pb-4 -mt-9">
          <div className="h-14 w-14 rounded-full border-[3px] border-card bg-card overflow-hidden mb-2 shadow-lg ring-1 ring-black/25">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-800">
                <UserRound className="h-7 w-7 text-slate-100" strokeWidth={1.75} />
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
