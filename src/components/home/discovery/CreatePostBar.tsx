"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Briefcase,
  Calendar,
  FileText,
  HelpCircle,
  ImageIcon,
  Loader2,
  MessageCircle,
  PenSquare,
  BookOpen,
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

const ACTIONS = [
  { href: null, label: "Photo", icon: ImageIcon, color: "text-sky-500", action: "photo" as const },
  { href: "/dashboard/jobs/new", label: "Job", icon: Briefcase, color: "text-blue-500" },
  { href: "/dashboard/business/new", label: "Listing", icon: ShoppingBag, color: "text-emerald-500" },
  { href: "/dashboard/articles/new", label: "Article", icon: FileText, color: "text-orange-500" },
  { href: "/dashboard/resources/new", label: "Resources", icon: BookOpen, color: "text-violet-500" },
  { href: null, label: "Update", icon: PenSquare, color: "text-fuchsia-500", action: "update" as const },
];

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

  function requireAuth() {
    if (!isSignedIn) {
      router.push("/sign-in");
      return false;
    }
    return true;
  }

  async function publish() {
    if (!requireAuth()) return;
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
            if (!requireAuth()) return;
            setOpen((o) => !o);
          }}
          className="flex-1 h-12 rounded-full border border-border/70 bg-muted/40 hover:bg-muted/70 px-4 text-left text-sm text-muted-foreground transition"
        >
          Start a post
        </button>
      </div>

      {/* Single row — no wrap */}
      <div className="px-2 pb-3 flex flex-nowrap items-center justify-between sm:justify-around gap-1 border-t border-border/40 pt-2 overflow-x-auto">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const className =
            "inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs sm:text-sm font-medium text-muted-foreground hover:bg-muted/60 transition shrink-0 whitespace-nowrap";
          if (a.href) {
            return (
              <Link key={a.label} href={a.href} className={className}>
                <Icon className={cn("h-4 w-4 sm:h-5 sm:w-5", a.color)} />
                {a.label}
              </Link>
            );
          }
          return (
            <button
              key={a.label}
              type="button"
              className={className}
              onClick={() => {
                if (!requireAuth()) return;
                if (a.action === "photo") {
                  toast.message("Describe your photo or paste an image link in the update.");
                }
                setOpen(true);
              }}
            >
              <Icon className={cn("h-4 w-4 sm:h-5 sm:w-5", a.color)} />
              {a.label}
            </button>
          );
        })}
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
