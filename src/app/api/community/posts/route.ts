import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const limit = Math.min(
      30,
      Math.max(5, Number(req.nextUrl.searchParams.get("limit") || 12))
    );
    const cursor = req.nextUrl.searchParams.get("cursor");
    const supabase = createAdminClient();
    let q = supabase
      .from("community_posts")
      .select(
        "id, author_id, post_type, title, body, category, country, city, image_urls, likes_count, comments_count, created_at, status"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (cursor) q = q.lt("created_at", cursor);
    const { data, error } = await q;
    if (error) {
      if (/relation|does not exist/i.test(error.message)) {
        return NextResponse.json({ items: [], nextCursor: null });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const items = data ?? [];
    const nextCursor =
      items.length === limit ? items[items.length - 1]?.created_at ?? null : null;
    return NextResponse.json({ items, nextCursor });
  } catch (e) {
    console.error("[community/posts GET]", e);
    return NextResponse.json({ items: [], nextCursor: null });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    body?: string;
    title?: string;
    post_type?: string;
    category?: string;
    country?: string;
    city?: string;
    image_url?: string;
    image_urls?: string[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const images = Array.isArray(body.image_urls)
    ? body.image_urls.filter((u) => typeof u === "string" && u.trim())
    : body.image_url
      ? [body.image_url.trim()]
      : [];

  // Strip markdown image syntax for stored text body (images go in image_urls)
  let text = (body.body ?? "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .trim();

  // If client sent only markdown image in body, extract URL
  if (!images.length && body.body) {
    const m = body.body.match(/!\[[^\]]*\]\(([^)]+)\)/);
    if (m?.[1]) images.push(m[1]);
  }

  if (text.length < 1 && images.length === 0) {
    return NextResponse.json(
      { error: "Write a short update or add a photo." },
      { status: 400 }
    );
  }
  if (text.length > 4000) {
    return NextResponse.json({ error: "Too long" }, { status: 400 });
  }
  if (!text && images.length) {
    text = " "; // body column is NOT NULL
  }

  // post_type must match schema check constraint
  const allowed = new Set([
    "update",
    "question",
    "discussion",
    "event",
    "article_share",
  ]);
  const postType = allowed.has(body.post_type || "")
    ? (body.post_type as string)
    : "update";

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("community_posts")
    .insert({
      author_id: userId,
      body: text,
      title: body.title?.trim() || null,
      post_type: postType,
      category: body.category || null,
      country: body.country || null,
      city: body.city || null,
      image_urls: images,
      status: "approved",
    })
    .select(
      "id, author_id, post_type, title, body, image_urls, created_at, status"
    )
    .single();

  if (error) {
    console.error("[community/posts POST]", error);
    if (/relation|does not exist/i.test(error.message)) {
      return NextResponse.json(
        {
          error:
            "Community posts table not installed. Run supabase/017_community_posts.sql",
        },
        { status: 503 }
      );
    }
    if (/foreign key|profiles/i.test(error.message)) {
      return NextResponse.json(
        { error: "Complete your profile before posting." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ post: data });
}
