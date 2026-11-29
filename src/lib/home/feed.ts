import { createAdminClient } from "@/lib/supabase";
import {
  scoreJob,
  type PersonalizationProfile,
} from "@/lib/personalization";

export type FeedItemType =
  | "job"
  | "listing"
  | "article"
  | "company"
  | "candidate"
  | "post";

export type FeedItem = {
  id: string;
  type: FeedItemType;
  title: string;
  description: string | null;
  href: string;
  image: string | null;
  category: string | null;
  location: string | null;
  createdAt: string;
  authorName: string | null;
  authorImage: string | null;
  meta?: Record<string, string | number | null | undefined>;
  /** Personalization score (jobs only); higher = better match */
  score?: number;
};

function loc(country?: string | null, city?: string | null) {
  return [city, country].filter(Boolean).join(", ") || null;
}

type PageOpts = {
  type?: "all" | "job" | "listing" | "article" | "following";
  cursor?: string | null;
  limit?: number;
  profile?: PersonalizationProfile | null;
  /** Clerk user id — required for type=following */
  userId?: string | null;
};

function mapJobs(
  rows: {
    id: string;
    job_title: string;
    job_description: string | null;
    country: string | null;
    city: string | null;
    category: string | null;
    employment_type: string | null;
    created_at: string;
    company_name: string | null;
    employer_id?: string | null;
  }[],
  profile?: PersonalizationProfile | null
): FeedItem[] {
  return rows.map((j) => {
    const score = profile
      ? scoreJob(
          {
            id: j.id,
            job_title: j.job_title,
            category: j.category,
            country: j.country,
            city: j.city,
            employment_type: j.employment_type,
            company_name: j.company_name,
          },
          profile
        )
      : 0;
    return {
      id: `job-${j.id}`,
      type: "job" as const,
      title: j.job_title,
      description: j.job_description?.slice(0, 220) ?? null,
      href: `/jobs/${j.id}`,
      image: null,
      category: j.category ?? j.employment_type ?? "Job",
      location: loc(j.country, j.city),
      createdAt: j.created_at,
      authorName: j.company_name ?? "Employer",
      authorImage: null,
      meta: { employment: j.employment_type, employerId: j.employer_id },
      score,
    };
  });
}

function mapListings(
  rows: {
    id: string;
    title: string;
    description: string | null;
    country: string | null;
    city: string | null;
    category: string | null;
    price: string | null;
    currency: string | null;
    created_at: string;
    image_url: string | null;
    image_urls: string[] | null;
  }[]
): FeedItem[] {
  return rows.map((l) => {
    const photos = l.image_urls ?? [];
    return {
      id: `listing-${l.id}`,
      type: "listing" as const,
      title: l.title,
      description: l.description?.slice(0, 220) ?? null,
      href: `/business/${l.id}`,
      image: photos[0] ?? l.image_url ?? null,
      category: l.category ?? "Business",
      location: loc(l.country, l.city),
      createdAt: l.created_at,
      authorName: "Business listing",
      authorImage: null,
      meta: { price: l.price, currency: l.currency },
    };
  });
}

function mapArticles(
  rows: {
    id: string;
    title: string;
    content: string | null;
    category: string | null;
    created_at: string;
  }[]
): FeedItem[] {
  return rows.map((a) => ({
    id: `article-${a.id}`,
    type: "article" as const,
    title: a.title,
    description: a.content?.slice(0, 220) ?? null,
    href: `/education/${a.id}`,
    image: null,
    category: a.category ?? "Learning",
    location: null,
    createdAt: a.created_at,
    authorName: "Hunared",
    authorImage: null,
  }));
}

/** Paginated mixed feed with optional type filter + soft personalization. */
export async function getDiscoveryFeedPage(opts: PageOpts = {}): Promise<{
  items: FeedItem[];
  nextCursor: string | null;
}> {
  const type = opts.type ?? "all";
  const limit = opts.limit ?? 12;
  const cursor = opts.cursor ?? null;
  const supabase = createAdminClient();
  const per =
    type === "all" || type === "following"
      ? Math.max(8, Math.ceil(limit * 1.2))
      : limit + 2;

  // Following graph (users + companies)
  let followedUserIds: string[] = [];
  let followedCompanyIds: string[] = [];
  let followedOwnerIds: string[] = [];
  if (type === "following" && opts.userId) {
    const { data: fol } = await supabase
      .from("follows")
      .select("target_type, target_id")
      .eq("follower_id", opts.userId)
      .limit(200);
    for (const f of fol ?? []) {
      if (f.target_type === "user") followedUserIds.push(f.target_id);
      if (f.target_type === "company") followedCompanyIds.push(f.target_id);
    }
    if (followedCompanyIds.length) {
      const { data: cos } = await supabase
        .from("companies")
        .select("id, owner_id")
        .in("id", followedCompanyIds);
      followedOwnerIds = (cos ?? [])
        .map((c) => c.owner_id)
        .filter(Boolean) as string[];
    }
  }

  const jobsQ = supabase
    .from("jobs")
    .select(
      "id, job_title, job_description, country, city, category, employment_type, created_at, company_name, employer_id, status"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(per);
  if (cursor) jobsQ.lt("created_at", cursor);

  const listQ = supabase
    .from("marketplace_listings")
    .select(
      "id, title, description, country, city, category, price, currency, created_at, image_url, image_urls, status"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(per);
  if (cursor) listQ.lt("created_at", cursor);

  const artQ = supabase
    .from("articles")
    .select("id, title, content, category, created_at, status")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(per);
  if (cursor) artQ.lt("created_at", cursor);

  const needJobs = type === "all" || type === "job" || type === "following";
  const needList = type === "all" || type === "listing";
  const needArt = type === "all" || type === "article";
  const needPosts = type === "all" || type === "following";

  let postsQ = supabase
    .from("community_posts")
    .select(
      "id, author_id, post_type, title, body, category, country, city, image_urls, created_at, status, likes_count"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(per);
  if (cursor) postsQ = postsQ.lt("created_at", cursor);

  const [jobsRes, listingsRes, articlesRes, postsRes] = await Promise.all([
    needJobs ? jobsQ : Promise.resolve({ data: [] as never[] }),
    needList ? listQ : Promise.resolve({ data: [] as never[] }),
    needArt ? artQ : Promise.resolve({ data: [] as never[] }),
    needPosts
      ? postsQ.then((r) => r).catch(() => ({ data: [] as never[] }))
      : Promise.resolve({ data: [] as never[] }),
  ]);

  type PostRow = {
    id: string;
    author_id?: string;
    title: string | null;
    body: string;
    category: string | null;
    country: string | null;
    city: string | null;
    created_at: string;
    post_type: string;
    likes_count?: number;
    image_urls?: string[] | null;
  };
  const postRows = (postsRes.data ?? []) as PostRow[];
  const authorIds = Array.from(
    new Set(postRows.map((p) => p.author_id).filter(Boolean) as string[])
  );
  const authorMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
  if (authorIds.length) {
    try {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", authorIds);
      for (const pr of profiles ?? []) {
        authorMap.set(pr.id, {
          full_name: pr.full_name,
          avatar_url: pr.avatar_url,
        });
      }
    } catch {
      /* ignore */
    }
  }

  const postItems: FeedItem[] = postRows.map((p) => {
    const mdImg = p.body?.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1] ?? null;
    const img =
      (Array.isArray(p.image_urls) && p.image_urls[0]) || mdImg || null;
    const textOnly = (p.body || "")
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .trim();
    const author = p.author_id ? authorMap.get(p.author_id) : undefined;
    return {
      id: `post-${p.id}`,
      type: "post" as FeedItemType,
      title: p.title || textOnly.slice(0, 80) || (img ? "Photo" : "Update"),
      description: textOnly.slice(0, 400) || null,
      href: `/#post-${p.id}`,
      image: img,
      category: img ? "Photo" : p.category || p.post_type || "Update",
      location: [p.city, p.country].filter(Boolean).join(", ") || null,
      createdAt: p.created_at,
      authorName: author?.full_name || "Member",
      authorImage: author?.avatar_url || null,
      meta: { likes: p.likes_count ?? 0, authorId: p.author_id },
    };
  });

  let items: FeedItem[] = [
    ...(needJobs ? mapJobs(jobsRes.data ?? [], opts.profile) : []),
    ...(needList ? mapListings(listingsRes.data ?? []) : []),
    ...(needArt ? mapArticles(articlesRes.data ?? []) : []),
    ...postItems,
  ];

  if (type === "following") {
    if (!followedUserIds.length && !followedCompanyIds.length) {
      return { items: [], nextCursor: null };
    }
    items = items.filter((it) => {
      if (it.type === "post") {
        const aid = it.meta?.authorId;
        return typeof aid === "string" && followedUserIds.includes(aid);
      }
      if (it.type === "job") {
        const eid = it.meta?.employerId;
        return typeof eid === "string" && followedOwnerIds.includes(eid);
      }
      return false;
    });
  }

  // Sort: personalized jobs float slightly; then by date
  items.sort((a, b) => {
    const sa = a.score ?? 0;
    const sb = b.score ?? 0;
    if (sa !== sb && (sa > 0 || sb > 0)) return sb - sa;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const page = items.slice(0, limit);
  const nextCursor =
    page.length === limit
      ? page[page.length - 1]?.createdAt ?? null
      : null;

  return { items: page, nextCursor };
}

/** Convenience: first page only (SSR homepage). */
export async function getDiscoveryFeed(
  limit = 24,
  profile?: PersonalizationProfile | null
): Promise<FeedItem[]> {
  const { items } = await getDiscoveryFeedPage({ limit, profile, type: "all" });
  return items;
}

export async function getFeedSidebarData() {
  const supabase = createAdminClient();
  const [jobs, companies, listings, articles] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, job_title, country, company_name")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("companies")
      .select("id, name, slug, industry, logo_url, headquarters_country, city")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("marketplace_listings")
      .select("id, title, price, currency, category")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("articles")
      .select("id, title, category")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return {
    jobs: (jobs.data ?? []).map((j) => ({
      id: j.id,
      title: j.job_title,
      job_title: j.job_title,
      country: j.country,
      city: null as string | null,
      company_name: j.company_name,
    })),
    companies: (companies.data ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      slug: (c as { slug?: string | null }).slug ?? null,
      logo_url: (c as { logo_url?: string | null }).logo_url ?? null,
      industry: Array.isArray(c.industry) ? c.industry[0] : (c.industry as string | null),
      city: (c as { city?: string | null }).city ?? null,
      country: c.headquarters_country,
    })),
    listings: listings.data ?? [],
    articles: articles.data ?? [],
  };
}
