import type { Metadata } from "next";
import type { ComponentType } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  FileText,
  MapPin,
  ShoppingBag,
  UserRound,
  Globe,
  BadgeCheck,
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
  seeker: "Professional",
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

  const isOwner = userId === profile.id;
  const isPublic =
    profile.listed_publicly ||
    profile.role === "employer" ||
    profile.role === "team" ||
    isOwner;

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
    [profile.city, profile.country || profile.location].filter(Boolean).join(", ") || null;
  const roleLabel = ROLE_LABEL[profile.role] || "Member";
  const joined = new Date(profile.created_at).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const initials = (profile.full_name || profile.username || "U")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const base = profile.username
    ? `/u/${encodeURIComponent(profile.username)}`
    : `/u/${profile.id}`;

  const tabs = [
    { id: "posts", label: "Posts", count: posts.length },
    { id: "jobs", label: "Jobs", count: jobs.length },
    { id: "listings", label: "Listings", count: listings.length },
    { id: "articles", label: "Articles", count: articles.length },
    { id: "about", label: "About", count: null as number | null },
  ];

  const displayName =
    (profile.full_name && profile.full_name.trim()) ||
    (profile.username ? `@${profile.username}` : "Hunared member");

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-44 sm:h-56 md:h-64 w-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, #0f172a 0%, #1e3a8a 28%, #2563eb 55%, #4f46e5 78%, #0ea5e9 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(253,196,21,0.35), transparent 50%), radial-gradient(ellipse 60% 50% at 85% 70%, rgba(56,189,248,0.4), transparent 45%)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute top-4 left-4 sm:left-6 z-10">
          <Button
            variant="secondary"
            size="sm"
            className="h-8 rounded-full bg-black/30 hover:bg-black/45 text-white border-0 backdrop-blur-sm"
            asChild
          >
            <Link href="/people">
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
              People
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 -mt-16 sm:-mt-20 pb-20 relative z-10">
        <div className="rounded-2xl border border-border/60 bg-card shadow-lg overflow-hidden">
          <div className="p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row gap-5 sm:gap-6">
              <div className="shrink-0 -mt-2 sm:-mt-4 self-start">
                <div className="h-[5.5rem] w-[5.5rem] sm:h-28 sm:w-28 rounded-full border-[4px] border-card bg-muted overflow-hidden shadow-xl ring-1 ring-black/10">
                  {profile.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-900 text-2xl sm:text-3xl font-bold text-white">
                      {initials || <UserRound className="h-10 w-10 text-slate-300" />}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-2 pt-0 sm:pt-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-foreground leading-tight">
                        {displayName}
                      </h1>
                      {profile.listed_publicly ? (
                        <BadgeCheck className="h-5 w-5 text-primary shrink-0" aria-label="Public profile" />
                      ) : null}
                    </div>
                    {profile.username ? (
                      <p className="text-sm text-muted-foreground font-medium">@{profile.username}</p>
                    ) : null}
                    {profile.profession ? (
                      <p className="text-[15px] text-foreground/90 font-medium pt-0.5">{profile.profession}</p>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pt-1">
                      <Badge variant="secondary" className="rounded-md text-[10px] font-semibold uppercase tracking-wide">
                        {roleLabel}
                      </Badge>
                      {profile.available_for_hire ? (
                        <Badge className="rounded-md text-[10px] font-semibold bg-emerald-600 hover:bg-emerald-600">
                          Open to work
                        </Badge>
                      ) : null}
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
                      {profile.company_website ? (
                        <a
                          href={profile.company_website}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          Website
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {isOwner ? (
                      <Button size="sm" className="rounded-lg h-9 px-4" asChild>
                        <Link href="/dashboard/profile">Edit profile</Link>
                      </Button>
                    ) : (
                      <>
                        <MessageButton
                          recipientId={profile.id}
                          contextType="general"
                          contextTitle={displayName}
                          contextHref={base}
                          className="h-9 rounded-lg"
                        />
                        {!userId ? (
                          <Button size="sm" variant="outline" className="rounded-lg h-9" asChild>
                            <Link href={`/sign-in?redirect_url=${encodeURIComponent(base)}`}>
                              Sign in to connect
                            </Link>
                          </Button>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 sm:gap-6 pt-3 border-t border-border/50 mt-3">
                  {[
                    { label: "Posts", value: posts.length },
                    { label: "Jobs", value: jobs.length },
                    { label: "Listings", value: listings.length },
                    { label: "Articles", value: articles.length },
                  ].map((s) => (
                    <div key={s.label} className="text-center min-w-[3.5rem]">
                      <p className="text-base font-bold text-foreground tabular-nums">{s.value}</p>
                      <p className="text-[11px] text-muted-foreground font-medium">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-2 sm:px-4 border-t border-border/50 bg-muted/20">
            <nav className="flex gap-0.5 overflow-x-auto">
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <Link
                    key={t.id}
                    href={`${base}?tab=${t.id}`}
                    className={cn(
                      "relative px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors",
                      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t.label}
                    {typeof t.count === "number" ? (
                      <span className="ml-1.5 text-[11px] font-medium opacity-70">{t.count}</span>
                    ) : null}
                    {active ? (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary" />
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {tab === "about" && (
            <div className="rounded-2xl border border-border/50 bg-card shadow-sm p-5 sm:p-6 space-y-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">About</h2>
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <Info label="Full name" value={displayName} />
                {profile.profession ? <Info label="Profession" value={profile.profession} /> : null}
                {profile.skill_level ? (
                  <Info label="Skill level" value={profile.skill_level.replace(/_/g, " ")} />
                ) : null}
                {place ? <Info label="Location" value={place} /> : null}
                <Info label="Member since" value={joined} />
                <Info label="Account type" value={roleLabel} />
                {profile.company_website ? (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground mb-0.5">Website</dt>
                    <dd>
                      <a
                        href={profile.company_website}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-primary hover:underline break-all font-medium"
                      >
                        {profile.company_website}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {profile.company_address ? (
                  <div className="sm:col-span-2">
                    <Info label="Address" value={profile.company_address} />
                  </div>
                ) : null}
              </dl>
              {profile.job_interests && profile.job_interests.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                    Interests
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.job_interests.map((i) => (
                      <Badge key={i} variant="outline" className="rounded-full font-normal px-2.5">
                        {i}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {tab === "posts" &&
            (posts.length === 0 ? (
              <Empty label="No public posts yet" icon={FileText} />
            ) : (
              posts.map(
                (p: {
                  id: string;
                  title: string | null;
                  body: string;
                  post_type: string;
                  created_at: string;
                  likes_count?: number;
                  category: string | null;
                }) => (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-border/50 bg-card shadow-sm p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="text-[10px] capitalize font-medium">
                        {p.post_type || p.category || "Update"}
                      </Badge>
                      <span>{formatRelativePosted(p.created_at)}</span>
                    </div>
                    {p.title ? <h3 className="font-semibold text-[15px] leading-snug">{p.title}</h3> : null}
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed line-clamp-8">
                      {p.body}
                    </p>
                  </article>
                )
              )
            ))}

          {tab === "jobs" &&
            (jobs.length === 0 ? (
              <Empty label="No public jobs" icon={Briefcase} />
            ) : (
              jobs.map(
                (j: {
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
                    className="flex items-start gap-3 rounded-2xl border border-border/50 bg-card shadow-sm p-4 hover:border-primary/40 hover:shadow-md transition"
                  >
                    <div className="h-11 w-11 rounded-xl bg-blue-500/15 flex items-center justify-center shrink-0">
                      <Briefcase className="h-5 w-5 text-blue-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm sm:text-[15px] truncate">{j.job_title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[j.company_name, j.city, j.country].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </Link>
                )
              )
            ))}

          {tab === "listings" &&
            (listings.length === 0 ? (
              <Empty label="No public listings" icon={ShoppingBag} />
            ) : (
              listings.map(
                (l: {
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
                    className="flex items-start gap-3 rounded-2xl border border-border/50 bg-card shadow-sm p-4 hover:border-primary/40 hover:shadow-md transition"
                  >
                    <div className="h-14 w-14 rounded-xl bg-muted overflow-hidden shrink-0">
                      {l.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.image_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm sm:text-[15px] truncate">{l.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[l.city, l.country].filter(Boolean).join(", ")}
                        {l.price != null ? ` · ${l.currency || ""} ${l.price}` : ""}
                      </p>
                    </div>
                  </Link>
                )
              )
            ))}

          {tab === "articles" &&
            (articles.length === 0 ? (
              <Empty label="No public articles" icon={FileText} />
            ) : (
              articles.map(
                (a: {
                  id: string;
                  title: string;
                  category: string | null;
                  created_at: string;
                }) => (
                  <Link
                    key={a.id}
                    href={`/education/${a.id}`}
                    className="block rounded-2xl border border-border/50 bg-card shadow-sm p-4 hover:border-primary/40 hover:shadow-md transition"
                  >
                    <p className="font-semibold text-sm sm:text-[15px]">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {[a.category, formatRelativePosted(a.created_at)].filter(Boolean).join(" · ")}
                    </p>
                  </Link>
                )
              )
            ))}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground mb-0.5">{label}</dt>
      <dd className="font-medium capitalize">{value}</dd>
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
    <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-12 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
        <Icon className="h-5 w-5 text-muted-foreground/70" />
      </div>
      <p className="text-sm text-muted-foreground font-medium">{label}</p>
    </div>
  );
}
