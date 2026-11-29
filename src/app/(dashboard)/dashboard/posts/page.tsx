import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase";
import {
  MyPostsClient,
  type MyPostItem,
} from "@/components/dashboard/MyPostsClient";

export const dynamic = "force-dynamic";

export default async function MyPostsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const supabase = createAdminClient();
  const items: MyPostItem[] = [];

  // Jobs
  try {
    const { data } = await supabase
      .from("jobs")
      .select("id, job_title, status, city, country, created_at")
      .eq("employer_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    for (const j of data ?? []) {
      items.push({
        id: j.id,
        kind: "job",
        title: j.job_title || "Job",
        status: j.status,
        subtitle: [j.city, j.country].filter(Boolean).join(", ") || null,
        href: `/jobs/${j.id}`,
        editHref: `/dashboard/jobs/${j.id}/edit`,
        createdAt: j.created_at,
        deleteApi: `/api/jobs/${j.id}`,
      });
    }
  } catch {
    /* ignore */
  }

  // Listings (marketplace)
  try {
    const { data } = await supabase
      .from("marketplace_listings")
      .select("id, title, status, category, city, created_at, image_url")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    for (const l of data ?? []) {
      items.push({
        id: l.id,
        kind: "listing",
        title: l.title || "Listing",
        status: l.status,
        subtitle: l.category || l.city || null,
        href: `/business/${l.id}`,
        editHref: `/dashboard/business/${l.id}/edit`,
        createdAt: l.created_at,
        imageUrl: l.image_url,
        deleteApi: `/api/market/${l.id}`,
      });
    }
  } catch {
    /* ignore */
  }

  // Articles
  try {
    const { data } = await supabase
      .from("articles")
      .select("id, title, status, category, created_at, content")
      .eq("author_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    for (const a of data ?? []) {
      const cover =
        typeof a.content === "string"
          ? a.content.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1] ?? null
          : null;
      items.push({
        id: a.id,
        kind: "article",
        title: a.title || "Article",
        status: a.status,
        subtitle: a.category || null,
        href: `/articles/${a.id}`,
        editHref: `/dashboard/articles/${a.id}/edit`,
        createdAt: a.created_at,
        imageUrl: cover,
        deleteApi: `/api/articles/${a.id}`,
      });
    }
  } catch {
    /* ignore */
  }

  // Resources
  try {
    const { data } = await supabase
      .from("learning_resources")
      .select("id, title, status, category, created_at")
      .eq("uploaded_by", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    for (const r of data ?? []) {
      items.push({
        id: r.id,
        kind: "resource",
        title: r.title || "Resource",
        status: r.status,
        subtitle: r.category || null,
        href: `/education/resources`,
        editHref: `/dashboard/resources/${r.id}/edit`,
        createdAt: r.created_at,
        deleteApi: `/api/learning/resources/${r.id}`,
      });
    }
  } catch {
    /* ignore */
  }

  // Community posts (photos + updates)
  try {
    const { data } = await supabase
      .from("community_posts")
      .select("id, title, body, post_type, created_at, image_urls, status")
      .eq("author_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    for (const p of data ?? []) {
      const body = ((p.body as string) || "").trim();
      const urls = Array.isArray(p.image_urls) ? (p.image_urls as string[]) : [];
      const mdImg = body.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1] || null;
      const img = urls[0] || mdImg || null;
      const textOnly = body.replace(/!\[[^\]]*\]\([^)]+\)/g, "").trim();
      const isPhoto = urls.length > 0 || !!mdImg;
      items.push({
        id: p.id,
        kind: isPhoto ? "photo" : "update",
        title:
          (p.title as string) ||
          textOnly.slice(0, 80) ||
          (isPhoto ? "Photo post" : "Update"),
        status: (p.status as string) || null,
        subtitle: (p.post_type as string) || null,
        href: `/#post-${p.id}`,
        editHref: `/dashboard/posts/${p.id}/edit`,
        createdAt: p.created_at as string,
        imageUrl: img,
        deleteApi: `/api/community/posts/${p.id}`,
      });
    }
  } catch {
    /* table may not exist yet */
  }

  items.sort((a, b) => {
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tb - ta;
  });

  return <MyPostsClient initialItems={items} />;
}
