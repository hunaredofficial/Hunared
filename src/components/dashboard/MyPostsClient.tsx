"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  FileText,
  FolderOpen,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  PenSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type MyPostItem = {
  id: string;
  kind: "photo" | "job" | "listing" | "article" | "resource" | "update";
  title: string;
  status?: string | null;
  subtitle?: string | null;
  href: string;
  editHref?: string | null;
  createdAt?: string | null;
  imageUrl?: string | null;
  deleteApi?: string | null;
};

const TABS: { id: "all" | MyPostItem["kind"]; label: string }[] = [
  { id: "all", label: "All" },
  { id: "photo", label: "Photos" },
  { id: "job", label: "Jobs" },
  { id: "listing", label: "Listings" },
  { id: "article", label: "Articles" },
  { id: "resource", label: "Resources" },
  { id: "update", label: "Updates" },
];

const KIND_ICON: Record<MyPostItem["kind"], React.ReactNode> = {
  photo: <ImageIcon className="h-4 w-4 text-sky-500" />,
  job: <Briefcase className="h-4 w-4 text-blue-500" />,
  listing: <ShoppingBag className="h-4 w-4 text-emerald-500" />,
  article: <FileText className="h-4 w-4 text-orange-500" />,
  resource: <FolderOpen className="h-4 w-4 text-violet-500" />,
  update: <PenSquare className="h-4 w-4 text-fuchsia-500" />,
};

const CREATE_LINKS: Partial<Record<MyPostItem["kind"] | "all", { href: string; label: string }>> = {
  all: { href: "/post", label: "Create" },
  job: { href: "/dashboard/jobs/new", label: "Post job" },
  listing: { href: "/dashboard/business/new", label: "New listing" },
  article: { href: "/dashboard/articles/new", label: "Write article" },
  resource: { href: "/dashboard/resources/new", label: "Add resource" },
  update: { href: "/?compose=update", label: "Post update" },
  photo: { href: "/?compose=photo", label: "Post photo" },
};

export function MyPostsClient({ initialItems }: { initialItems: MyPostItem[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const [items, setItems] = useState(initialItems);
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (tab === "all") return items;
    return items.filter((i) => i.kind === tab);
  }, [items, tab]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    for (const i of items) c[i.kind] = (c[i.kind] ?? 0) + 1;
    return c;
  }, [items]);

  async function handleDelete(item: MyPostItem) {
    if (!item.deleteApi) {
      toast.error("Delete is not available for this item");
      return;
    }
    if (!confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    setDeleting(item.id);
    try {
      const res = await fetch(item.deleteApi, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not delete");
        return;
      }
      setItems((prev) => prev.filter((x) => !(x.id === item.id && x.kind === item.kind)));
      toast.success("Deleted");
    } catch {
      toast.error("Could not delete");
    } finally {
      setDeleting(null);
    }
  }

  const create = CREATE_LINKS[tab] ?? CREATE_LINKS.all!;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Posts</h1>
          <p className="text-sm text-muted-foreground">
            Manage photos, jobs, listings, articles, resources, and updates in one place.
          </p>
        </div>
        <Button asChild className="gap-1.5">
          <Link href={create.href}>
            <Plus className="h-4 w-4" />
            {create.label}
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-border/50 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition border",
              tab === t.id
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border/60 text-muted-foreground hover:bg-muted/50"
            )}
          >
            {t.label}
            <span className="ml-1 opacity-70">({counts[t.id] ?? 0})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border/50 bg-card p-12 text-center">
          <p className="text-muted-foreground text-sm">No posts in this category yet.</p>
          <Button asChild className="mt-4 gap-1.5" size="sm">
            <Link href={create.href}>
              <Plus className="h-4 w-4" />
              {create.label}
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((item) => (
            <li
              key={`${item.kind}-${item.id}`}
              className="rounded-xl border border-border/50 bg-card p-3 sm:p-4 flex items-start gap-3"
            >
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0 overflow-hidden">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  KIND_ICON[item.kind]
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="text-[10px] uppercase tracking-wide font-semibold text-muted-foreground">
                    {item.kind}
                  </span>
                  {item.status ? (
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {item.status}
                    </Badge>
                  ) : null}
                </div>
                <Link href={item.href} className="text-sm font-semibold hover:underline line-clamp-2">
                  {item.title}
                </Link>
                {item.subtitle ? (
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.subtitle}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {item.editHref ? (
                  <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                    <Link href={item.editHref} aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : null}
                {item.deleteApi ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    disabled={deleting === item.id}
                    onClick={() => handleDelete(item)}
                    aria-label="Delete"
                  >
                    {deleting === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
