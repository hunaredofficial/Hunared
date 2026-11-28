"use client";

import Link from "next/link";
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
} from "lucide-react";
import { useAuth, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/saved", label: "Saved", icon: Bookmark },
  { href: "/dashboard/business", label: "My Listings", icon: ShoppingBag },
  { href: "/dashboard/jobs", label: "My Jobs", icon: Briefcase },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/candidates", label: "Talent", icon: UserRound },
  { href: "/following", label: "Following", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export function LeftSidebar() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const name = user?.fullName || user?.firstName || "Guest";
  const avatar = user?.imageUrl;

  return (
    <div className="space-y-3 sticky top-16">
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <div className="h-14 bg-gradient-to-r from-primary/25 via-primary/10 to-transparent" />
        <div className="px-4 pb-4 -mt-6">
          <div className="h-14 w-14 rounded-full border-2 border-card bg-muted overflow-hidden mb-2">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-lg font-semibold text-muted-foreground">
                {name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          {isSignedIn ? (
            <>
              <p className="text-sm font-semibold truncate">{name}</p>
              <Link
                href="/dashboard/profile"
                className="text-xs text-primary hover:underline"
              >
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
        <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Quick access
        </p>
        <ul className="space-y-0.5">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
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
