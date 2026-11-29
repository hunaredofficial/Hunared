import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function loadOwned(id: string, userId: string) {
  const supabase = createAdminClient();
  const { data: row, error } = await supabase
    .from("community_posts")
    .select(
      "id, author_id, title, body, post_type, image_urls, status, created_at"
    )
    .eq("id", id)
    .maybeSingle();
  if (error) return { error: error.message, status: 500 as const };
  if (!row) return { error: "Not found", status: 404 as const };
  if (row.author_id !== userId) return { error: "Forbidden", status: 403 as const };
  return { row, supabase };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const result = await loadOwned(id, userId);
  if ("error" in result && result.error)
    return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ post: result.row });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const result = await loadOwned(id, userId);
  if ("error" in result && result.error)
    return NextResponse.json({ error: result.error }, { status: result.status });

  let body: {
    title?: string | null;
    body?: string;
    image_urls?: string[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if ("title" in body) update.title = body.title?.trim() || null;
  if (typeof body.body === "string") {
    const text = body.body.replace(/!\[[^\]]*\]\([^)]+\)/g, "").trim();
    update.body = text || " ";
  }
  if (Array.isArray(body.image_urls)) {
    update.image_urls = body.image_urls.filter(
      (u) => typeof u === "string" && u.trim()
    );
  }

  const { data, error } = await result.supabase!
    .from("community_posts")
    .update(update)
    .eq("id", id)
    .select(
      "id, author_id, title, body, post_type, image_urls, status, created_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ post: data });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const result = await loadOwned(id, userId);
  if ("error" in result && result.error)
    return NextResponse.json({ error: result.error }, { status: result.status });

  const { error } = await result.supabase!
    .from("community_posts")
    .delete()
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
