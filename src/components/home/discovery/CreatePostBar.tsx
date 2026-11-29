"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { uploadToCloudinary } from "@/lib/cloudinary";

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
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [postType, setPostType] =
    useState<(typeof POST_TYPES)[number]["id"]>("update");
  const [posting, setPosting] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const compose = params.get("compose");
    if (compose === "photo") {
      if (!isSignedIn) {
        router.push("/sign-in");
        return;
      }
      photoInputRef.current?.click();
    } else if (compose === "update") {
      if (!isSignedIn) {
        router.push("/sign-in");
        return;
      }
      setOpen(true);
    }
  }, [isSignedIn, router]);

  const avatar = user?.imageUrl;
  const name = user?.fullName || user?.firstName || "You";

  function requireAuth() {
    if (!isSignedIn) {
      router.push("/sign-in");
      return false;
    }
    return true;
  }

  async function onPhotoSelected(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image must be under 8MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setUploadingPhoto(true);
    try {
      const { url } = await uploadToCloudinary(file, "hunared/posts");
      setPhotoUrl(url);
      setOpen(true);
      toast.success("Photo added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function publish() {
    if (!requireAuth()) return;
    const body = text.trim();
    if (body.length < 1 && !photoUrl) {
      toast.error("Write something or add a photo");
      return;
    }
    setPosting(true);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: body || (photoUrl ? " " : ""),
          title: title.trim() || undefined,
          post_type: postType,
          image_urls: photoUrl ? [photoUrl] : [],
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
      setPhotoUrl(null);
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
      <input
        ref={photoInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          void onPhotoSelected(file);
        }}
      />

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

      <div className="px-2 pb-3 grid grid-cols-6 gap-1 border-t border-border/40 pt-2">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const className =
            "flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[11px] sm:text-xs font-medium text-muted-foreground hover:bg-muted/60 transition";
          if (a.href) {
            return (
              <Link key={a.label} href={a.href} className={className}>
                <Icon className={cn("h-5 w-5", a.color)} />
                <span>{a.label}</span>
              </Link>
            );
          }
          return (
            <button
              key={a.label}
              type="button"
              className={className}
              disabled={a.action === "photo" && uploadingPhoto}
              onClick={() => {
                if (!requireAuth()) return;
                if (a.action === "photo") {
                  photoInputRef.current?.click();
                  return;
                }
                setOpen(true);
              }}
            >
              {a.action === "photo" && uploadingPhoto ? (
                <Loader2 className={cn("h-5 w-5 animate-spin", a.color)} />
              ) : (
                <Icon className={cn("h-5 w-5", a.color)} />
              )}
              <span>{a.label}</span>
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

          {photoUrl ? (
            <div className="relative inline-block max-w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt="Upload"
                className="max-h-48 rounded-lg border border-border/50 object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                aria-label="Remove photo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-border/70 px-3 py-2 text-xs text-muted-foreground hover:bg-muted/40"
            >
              <ImageIcon className="h-4 w-4 text-sky-500" />
              {uploadingPhoto ? "Uploading…" : "Add photo"}
            </button>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false);
                setPhotoUrl(null);
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="rounded-full px-5"
              disabled={posting || uploadingPhoto}
              onClick={publish}
            >
              {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
