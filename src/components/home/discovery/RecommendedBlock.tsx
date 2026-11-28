"use client";

import Link from "next/link";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FollowButton } from "@/components/shared/FollowButton";

export type RecommendCompany = {
  id: string;
  name: string;
  slug?: string | null;
  logo_url?: string | null;
  industry?: string | null;
  city?: string | null;
  country?: string | null;
};

export function RecommendedBlock({ companies }: { companies: RecommendCompany[] }) {
  if (!companies?.length) return null;

  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
      <div className="px-4 pt-4 pb-2">
        <h3 className="text-base font-semibold">Recommended for you</h3>
      </div>
      <ul className="divide-y divide-border/40">
        {companies.slice(0, 4).map((c) => (
          <li key={c.id} className="px-4 py-3 flex items-start gap-3">
            <div className="h-12 w-12 rounded-lg bg-muted border border-border/40 overflow-hidden flex items-center justify-center shrink-0">
              {c.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.logo_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <Building2 className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link
                href={c.slug ? `/companies/${c.slug}` : "/companies"}
                className="text-sm font-semibold hover:text-primary hover:underline line-clamp-1"
              >
                {c.name}
              </Link>
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {[c.industry, c.city, c.country].filter(Boolean).join(" · ") ||
                  "Company on Hunared"}
              </p>
            </div>
            <FollowButton targetType="company" targetId={c.id} className="shrink-0 h-8" />
          </li>
        ))}
      </ul>
      <div className="border-t border-border/40 px-4 py-2.5">
        <Link
          href="/companies"
          className="text-sm font-semibold text-primary hover:underline inline-flex"
        >
          Show more →
        </Link>
      </div>
    </div>
  );
}
