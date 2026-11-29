import Link from "next/link";
import type { Metadata } from "next";
import { CreatePostBar } from "@/components/home/discovery/CreatePostBar";
import { DiscoveryFeedClient } from "@/components/home/discovery/DiscoveryFeedClient";
import { LeftSidebar } from "@/components/home/discovery/LeftSidebar";
import { RightSidebar } from "@/components/home/discovery/RightSidebar";
import { RecommendedBlock } from "@/components/home/discovery/RecommendedBlock";
import { DiscoverySearchBar } from "@/components/home/discovery/DiscoverySearchBar";
import { StickyRail } from "@/components/home/discovery/StickyRail";
import {
  getDiscoveryFeedPage,
  getFeedSidebarData,
} from "@/lib/home/feed";
import { PremiumAdSlot } from "@/components/ads/PremiumAdSlot";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase";
import type { PersonalizationProfile } from "@/lib/personalization";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Hunared — Global discovery for work, business & learning",
  },
  description:
    "Discover jobs, talent, companies, business listings, learning, and take a mindful break in MindSpace — one global platform.",
  openGraph: {
    title: "Hunared — Global discovery platform",
  },
};

async function loadProfile(): Promise<PersonalizationProfile | null> {
  try {
    const { userId } = await auth();
    if (!userId) return null;
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("profiles")
      .select("job_interests, profession, country, city, skill_level")
      .eq("id", userId)
      .maybeSingle();
    if (!data) return null;
    return {
      job_interests: data.job_interests,
      profession: data.profession,
      country: data.country,
      city: data.city,
      skill_level: data.skill_level,
    };
  } catch {
    return null;
  }
}

export default async function HomePage() {
  let items: Awaited<ReturnType<typeof getDiscoveryFeedPage>>["items"] = [];
  let nextCursor: string | null = null;
  let sidebar: Awaited<ReturnType<typeof getFeedSidebarData>> = {
    jobs: [],
    companies: [],
    listings: [],
    articles: [],
  };

  try {
    const profile = await loadProfile();
    const [page, side] = await Promise.all([
      getDiscoveryFeedPage({ limit: 12, type: "all", profile }),
      getFeedSidebarData(),
    ]);
    items = page.items;
    nextCursor = page.nextCursor;
    sidebar = side;
  } catch {
    // empty states
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-muted/30">
      <DiscoverySearchBar />

      <div className="mx-auto max-w-6xl px-3 sm:px-4 lg:px-5 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_300px] gap-3 lg:gap-4 items-start">
          {/* Left — moves up then sticks; center keeps scrolling */}
          <aside className="hidden lg:block">
            <StickyRail>
              <LeftSidebar />
            </StickyRail>
          </aside>

          <main className="min-w-0 space-y-3">
            <CreatePostBar />

            <RecommendedBlock companies={sidebar.companies ?? []} />

            <div className="rounded-xl overflow-hidden">
              <PremiumAdSlot slotId="home_hero" legacySlotName="homepage_hero" />
            </div>

            <DiscoveryFeedClient
              initialItems={items}
              initialCursor={nextCursor}
            />
          </main>

          {/* Right — scrolls up with page, then stops with Hunared info links visible */}
          <aside className="hidden lg:block">
            <StickyRail>
              <RightSidebar data={sidebar} />
            </StickyRail>
          </aside>
        </div>

        <div className="lg:hidden mt-4 grid grid-cols-2 gap-2">
          <Link
            href="/mindspace"
            className="rounded-xl border border-border/50 bg-card px-3 py-3 text-sm font-semibold shadow-sm"
          >
            MindSpace games
          </Link>
          <Link
            href="/jobs"
            className="rounded-xl border border-border/50 bg-card px-3 py-3 text-sm font-semibold shadow-sm"
          >
            Browse jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
