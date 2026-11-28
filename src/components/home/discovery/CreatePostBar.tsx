"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Briefcase,
  Calendar,
  FileText,
  HelpCircle,
  Loader2,
  MessageCircle,
  PenSquare,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const POST_TYPES = [
  { id: "update", label: "Update", icon: PenSquare },
  { id: "question", label: "Question", icon: HelpCircle },
  { id: "discussion", label: "Discussion", icon: MessageCircle },
  { id: "event", label: "Event", icon: Calendar },
] as const;

export function CreatePostBar() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [postType, setPostType] =
    useState<(typeof POST_TYPES)[number]["id"]>("update");
  const [posting, setPosting] = useState(false);

  const avatar = user?.imageUrl;
  const name = user?.fullName || user?.firstName || "You";

  async function publish() {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    const body = text.trim();
    if (body.length < 3) {
      toast.error("Write a short update first");
      return;
    }
    setPosting(true);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body,
          title: title.trim() || undefined,
          post_type: postType,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not post");
        return;
      }
      toast.success("Posted");
      setText("");
      setTitle("");
      setOpen(false);
      window.dispatchEvent(new CustomEvent("hunared:feed-refresh"));
    } catch {
      toast.error("Could not post");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
      <div className="p-3 sm:p-4 flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-muted overflow-hidden shrink-0 border border-border/40">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-sm font-semibold text-muted-foreground">
              {name.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (!isSignedIn) {
              router.push("/sign-in");
              return;
            }
            setOpen((o) => !o);
          }}
          className="flex-1 h-12 rounded-full border border-border/70 bg-muted/40 hover:bg-muted/70 px-4 text-left text-sm text-muted-foreground transition"
        >
          Start a post
        </button>
      </div>

      {/* Website-related shortcuts — no Video */}
      <div className="px-2 pb-3 flex flex-wrap items-center justify-around gap-1 border-t border-border/40 pt-2">
        <Link
          href="/dashboard/jobs/new"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/60 transition"
        >
          <Briefcase className="h-5 w-5 text-sky-500" />
          Job
        </Link>
        <Link
          href="/dashboard/business/new"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/60 transition"
        >
          <ShoppingBag className="h-5 w-5 text-emerald-500" />
          Listing
        </Link>
        <Link
          href="/dashboard/articles/new"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/60 transition"
        >
          <FileText className="h-5 w-5 text-orange-500" />
          Article
        </Link>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/60 transition"
          onClick={() => {
            if (!isSignedIn) router.push("/sign-in");
            else setOpen(true);
          }}
        >
          <PenSquare className="h-5 w-5 text-violet-500" />
          Update
        </button>
      </div>

      {open && (
        <div className="border-t border-border/50 p-4 space-y-3 bg-card">
          <div className="flex flex-wrap gap-1.5">
            {POST_TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPostType(t.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    postType === t.id
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/60 text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="w-full h-10 rounded-lg border border-border/60 bg-background px-3 text-sm"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Share an update with the Hunared community…"
            className="w-full rounded-lg border border-border/60 bg-background px-3 py-2.5 text-sm resize-y min-h-[100px]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" className="rounded-full px-5" disabled={posting} onClick={publish}>
              {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
