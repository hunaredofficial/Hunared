import type { Metadata } from "next";
import type { ComponentType } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  ArrowLeft,
  Briefcase,
  FileText,
  MapPin,
  ShoppingBag,
  UserRound,
  Calendar,
} from "lucide-react";
import { createAdminClient } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageButton } from "@/components/messages/MessageButton";
import { cn } from "@/lib/utils";
import { formatRelativePosted } from "@/lib/relativeDate";

type ProfileRow = {
  id: string;
  role: string;
  full_name: string;
  username: string | null;
  profession: string | null;
  location: string | null;
  country: string | null;
  city: string | null;
  avatar_url: string | null;
  job_interests: string[] | null;
  skill_level: string | null;
  available_for_hire: boolean;
  listed_publicly: boolean;
  company_website: string | null;
  company_address: string | null;
  created_at: string;
  deleted_at: string | null;
};

const ROLE_LABEL: Record<string, string> = {
  seeker: "People",
  employer: "Company",
  personal: "Member",
  team: "Team",
  business: "Business",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadProfile(username);
  if (!profile) return { title: "Profile" };
  const handle = profile.username ? `@${profile.username}` : profile.full_name;
  return {
    title: `${profile.full_name} (${handle})`,
    description: profile.profession
      ? `${profile.full_name} — ${profile.profession} on Hunared`
      : `${profile.full_name}'s profile on Hunared`,
  };
}

async function loadProfile(key: string): Promise<ProfileRow | null> {
  try {
    const supabase = createAdminClient();
    const decoded = decodeURIComponent(key);
    // username first
    let { data } = await supabase
      .from("profiles")
      .select(
        "id, role, full_name, username, profession, location, country, city, avatar_url, job_interests, skill_level, available_for_hire, listed_publicly, company_website, company_address, created_at, deleted_at"
      )
      .ilike("username", decoded)
      .is("deleted_at", null)
      .maybeSingle();

    if (!data) {
      const byId = await supabase
        .from("profiles")
        .select(
          "id, role, full_name, username, profession, location, country, city, avatar_url, job_interests, skill_level, available_for_hire, listed_publicly, company_website, company_address, created_at, deleted_at"
        )
        .eq("id", decoded)
        .is("deleted_at", null)
        .maybeSingle();
      data = byId.data;
    }
    return (data as ProfileRow) || null;
  } catch {
    return null;
  }
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { username } = await params;
  const sp = await searchParams;
  const tab = (sp.tab || "posts").toLowerCase();
  const { userId } = await auth();

  const profile = await loadProfile(username);
  if (!profile) notFound();

  // Privacy: seekers not listed publicly are only fully visible to self
  const isOwner = userId === profile.id;
  const isPublic =
    profile.listed_publicly ||
    profile.role === "employer" ||
    profile.role === "team" ||
    isOwner;

  if (!isPublic && !isOwner) {
    // Still allow minimal identity if they posted publicly — check posts later
  }

  const supabase = createAdminClient();

  const [postsRes, jobsRes, listingsRes, articlesRes] = await Promise.all([
    supabase
      .from("community_posts")
      .select("id, title, body, post_type, created_at, status, likes_count, category")
      .eq("author_id", profile.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(40)
      .then((r) => r)
      .catch(() => ({ data: [] as never[] })),
    supabase
      .from("jobs")
      .select("id, job_title, country, city, created_at, status, company_name")
      .eq("employer_id", profile.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(30)
      .then((r) => r)
      .catch(() => ({ data: [] as never[] })),
    supabase
      .from("marketplace_listings")
      .select("id, title, price, currency, country, city, created_at, status, image_url")
      .eq("seller_id", profile.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(30)
      .then((r) => r)
      .catch(() => ({ data: [] as never[] })),
    supabase
      .from("articles")
      .select("id, title, category, created_at, status")
      .eq("author_id", profile.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(30)
      .then((r) => r)
      .catch(() => ({ data: [] as never[] })),
  ]);

  const posts = postsRes.data ?? [];
  const jobs = jobsRes.data ?? [];
  const listings = listingsRes.data ?? [];
  const articles = articlesRes.data ?? [];

  const hasPublicContent =
    posts.length > 0 || jobs.length > 0 || listings.length > 0 || articles.length > 0;

  if (!isPublic && !hasPublicContent) notFound();

  const place =
    [profile.city, profile.country || profile.location].filter(Boolean).join(", ") ||
    null;
  const roleLabel = ROLE_LABEL[profile.role] || "Member";
  const joined = new Date(profile.created_at).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const initials = profile.full_name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const tabs = [
    { id: "posts", label: "Posts", count: posts.length },
    { id: "jobs", label: "Jobs", count: jobs.length },
    { id: "listings", label: "Listings", count: listings.length },
    { id: "articles", label: "Articles", count: articles.length },
    { id: "about", label: "About", count: null as number | null },
  ];

  const base = profile.username
    ? `/u/${encodeURIComponent(profile.username)}`
    : `/u/${profile.id}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Cover */}
      <div className="relative h-40 sm:h-52 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, #1e3a5f 0%, #1d4ed8 35%, #7c3aed 65%, #b45309 100%)",
            backgroundSize: "200% 200%",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 sm:left-6">
          <Button variant="secondary" size="sm" className="h-8 rounded-lg bg-background/80 backdrop-blur" asChild>
            <Link href="/people">
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              People
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 -mt-12 sm:-mt-14 pb-16">
        {/* Identity card */}
        <div className="rounded-2xl border border-border/50 bg-card shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-card bg-muted overflow-hidden shadow-lg shrink-0 -mt-2 sm:-mt-10 ring-1 ring-black/10">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-800 text-2xl font-semibold text-white">
                  {initials || <UserRound className="h-10 w-10 text-slate-200" />}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                  {profile.full_name}
                </h1>
                <Badge variant="secondary" className="rounded-md text-[11px]">
                  {roleLabel}
                </Badge>
                {profile.available_for_hire ? (
                  <Badge className="rounded-md text-[11px] bg-emerald-600/90">
                    Open to work
                  </Badge>
                ) : null}
              </div>
              {profile.username ? (
                <p className="text-sm text-muted-foreground">@{profile.username}</p>
              ) : null}
              {profile.profession ? (
                <p className="text-sm font-medium text-foreground/90">{profile.profession}</p>
              ) : null}
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-0.5">
                {place ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {place}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {joined}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {isOwner ? (
                <Button size="sm" className="rounded-lg" asChild>
                  <Link href="/dashboard/profile">Edit profile</Link>
                </Button>
              ) : (
                <>
                  <MessageButton
                    recipientId={profile.id}
                    contextType="general"
                    contextTitle={profile.full_name}
                    contextHref={base}
                    className="h-9 rounded-lg"
                  />
                  {userId ? null : (
                    <Button size="sm" variant="outline" className="rounded-lg" asChild>
                      <Link href={`/sign-in?redirect_url=${encodeURIComponent(base)}`}>
                        Sign in to connect
                      </Link>
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-5 flex gap-1 overflow-x-auto border-t border-border/50 pt-3">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <Link
                  key={t.id}
                  href={`${base}?tab=${t.id}`}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition",
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {t.label}
                  {typeof t.count === "number" ? (
                    <span className="ml-1 text-[11px] opacity-70">{t.count}</span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Tab panels */}
        <div className="mt-4 space-y-3">
          {tab === "about" && (
            <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                About
              </h2>
              <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-muted-foreground text-xs">Full name</dt>
                  <dd className="font-medium">{profile.full_name}</dd>
                </div>
                {profile.profession ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">Profession</dt>
                    <dd className="font-medium">{profile.profession}</dd>
                  </div>
                ) : null}
                {profile.skill_level ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">Skill level</dt>
                    <dd className="font-medium capitalize">{profile.skill_level}</dd>
                  </div>
                ) : null}
                {place ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">Location</dt>
                    <dd className="font-medium">{place}</dd>
                  </div>
                ) : null}
                {profile.company_website ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">Website</dt>
                    <dd>
                      <a
                        href={profile.company_website}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-primary hover:underline break-all"
                      >
                        {profile.company_website}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {profile.company_address ? (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground text-xs">Address</dt>
                    <dd className="font-medium">{profile.company_address}</dd>
                  </div>
                ) : null}
              </dl>
              {profile.job_interests && profile.job_interests.length > 0 ? (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.job_interests.map((i) => (
                      <Badge key={i} variant="outline" className="rounded-md font-normal">
                        {i}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {tab === "posts" && (
            <>
              {posts.length === 0 ? (
                <Empty label="No public posts yet" icon={FileText} />
              ) : (
                posts.map((p: {
                  id: string;
                  title: string | null;
                  body: string;
                  post_type: string;
                  created_at: string;
                  likes_count?: number;
                  category: string | null;
                }) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-border/50 bg-card p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="text-[10px] capitalize">
                        {p.post_type || p.category || "Update"}
                      </Badge>
                      <span>{formatRelativePosted(p.created_at)}</span>
                    </div>
                    {p.title ? (
                      <h3 className="font-semibold text-sm sm:text-base">{p.title}</h3>
                    ) : null}
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap line-clamp-6">
                      {p.body}
                    </p>
                  </div>
                ))
              )}
            </>
          )}

          {tab === "jobs" && (
            <>
              {jobs.length === 0 ? (
                <Empty label="No public jobs" icon={Briefcase} />
              ) : (
                jobs.map((j: {
                  id: string;
                  job_title: string;
                  country: string | null;
                  city: string | null;
                  created_at: string;
                  company_name: string | null;
                }) => (
                  <Link
                    key={j.id}
                    href={`/jobs/${j.id}`}
                    className="block rounded-xl border border-border/50 bg-card p-4 hover:border-primary/40 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0">
                        <Briefcase className="h-4 w-4 text-blue-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{j.job_title}</p>
                        <p className="text-xs text-muted-foreground">
                          {[j.company_name, j.city, j.country].filter(Boolean).join(" · ")}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {formatRelativePosted(j.created_at)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </>
          )}

          {tab === "listings" && (
            <>
              {listings.length === 0 ? (
                <Empty label="No public listings" icon={ShoppingBag} />
              ) : (
                listings.map((l: {
                  id: string;
                  title: string;
                  price: number | null;
                  currency: string | null;
                  country: string | null;
                  city: string | null;
                  created_at: string;
                  image_url: string | null;
                }) => (
                  <Link
                    key={l.id}
                    href={`/business/${l.id}`}
                    className="block rounded-xl border border-border/50 bg-card p-4 hover:border-primary/40 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden shrink-0">
                        {l.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={l.image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{l.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {[l.city, l.country].filter(Boolean).join(", ")}
                          {l.price != null
                            ? ` · ${l.currency || ""} ${l.price}`
                            : ""}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </>
          )}

          {tab === "articles" && (
            <>
              {articles.length === 0 ? (
                <Empty label="No public articles" icon={FileText} />
              ) : (
                articles.map((a: {
                  id: string;
                  title: string;
                  category: string | null;
                  created_at: string;
                }) => (
                  <Link
                    key={a.id}
                    href={`/education/${a.id}`}
                    className="block rounded-xl border border-border/50 bg-card p-4 hover:border-primary/40 transition"
                  >
                    <p className="font-semibold text-sm">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {[a.category, formatRelativePosted(a.created_at)].filter(Boolean).join(" · ")}
                    </p>
                  </Link>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Empty({
  label,
  icon: Icon,
}: {
  label: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border/60 bg-card/50 p-10 text-center">
      <Icon className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
