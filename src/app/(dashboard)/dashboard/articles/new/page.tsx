"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import ReCAPTCHA from "react-google-recaptcha";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ARTICLE_CATEGORIES, ARTICLE_SUBCATEGORIES } from "@/lib/constants";
import {
  Bold,
  Heading2,
  List,
  ListOrdered,
  Eye,
  EyeOff,
  ImageIcon,
  Link2,
  Upload,
} from "lucide-react";
import { linkifyText } from "@/lib/content/linkify";
import { uploadToCloudinary } from "@/lib/cloudinary";

const RECAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";

export default function NewArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [coverImage, setCoverImage] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const subOptions = ARTICLE_SUBCATEGORIES[category] ?? [];

  function insertAtCursor(before: string, after = "", placeholder = "") {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => prev + before + placeholder + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + before.length + selected.length + after.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function addHeading() {
    insertAtCursor("\n## ", "\n", "Heading");
  }
  function addBold() {
    insertAtCursor("**", "**", "bold text");
  }
  function addBullet() {
    insertAtCursor("\n* ", "", "Bullet point");
  }
  function addNumbered() {
    insertAtCursor("\n1. ", "", "Numbered point");
  }
  function addLink() {
    const url = window.prompt("Paste link URL");
    if (!url?.trim()) return;
    let href = url.trim();
    if (!/^https?:\/\//i.test(href)) href = `https://${href}`;
    insertAtCursor(href + " ", "", "");
  }

  function formatInline(text: string) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-foreground">
            {linkifyText(part.slice(2, -2), `b-${i}`)}
          </strong>
        );
      }
      return <span key={i}>{linkifyText(part, `t-${i}`)}</span>;
    });
  }

  function renderPreview(text: string) {
    if (!text.trim() && !coverImage) {
      return (
        <p className="text-sm text-muted-foreground italic">
          Preview appears as you write…
        </p>
      );
    }
    const lines = text.split("\n");
    return (
      <div className="space-y-2 text-sm leading-relaxed">
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt="Cover"
            className="w-full max-h-48 object-cover rounded-lg border border-border/50 mb-3"
          />
        ) : null}
        {lines.map((line, i) => {
          const t = line.trim();
          const imgMatch = t.match(/^!\[(.*?)\]\((.*?)\)$/);
          if (imgMatch) {
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={imgMatch[2]}
                alt={imgMatch[1] || "Image"}
                className="w-full max-h-40 object-cover rounded-lg border border-border/50"
              />
            );
          }
          if (t.startsWith("## ")) {
            return (
              <h2 key={i} className="text-base font-bold text-foreground pt-3">
                {t.replace(/^##\s+/, "")}
              </h2>
            );
          }
          if (t.startsWith("# ")) {
            return (
              <h1 key={i} className="text-lg font-bold text-foreground pt-3">
                {t.replace(/^#\s+/, "")}
              </h1>
            );
          }
          if (t.startsWith("* ") || t.startsWith("- ")) {
            return (
              <div key={i} className="flex gap-2 pl-1">
                <span className="text-primary mt-0.5">•</span>
                <span>{formatInline(t.replace(/^[\*\-]\s+/, ""))}</span>
              </div>
            );
          }
          if (/^\d+\.\s+/.test(t)) {
            return (
              <div key={i} className="flex gap-2 pl-1">
                <span className="text-muted-foreground font-medium min-w-[1.25rem]">
                  {t.match(/^\d+/)?.[0]}.
                </span>
                <span>{formatInline(t.replace(/^\d+\.\s+/, ""))}</span>
              </div>
            );
          }
          if (!t) return <div key={i} className="h-2" />;
          return (
            <p key={i} className="text-foreground/90">
              {formatInline(line)}
            </p>
          );
        })}
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!content.trim()) {
      toast.error("Content is required");
      return;
    }
    if (!category) {
      toast.error("Please select a category");
      return;
    }
    if (RECAPTCHA_SITE_KEY && !recaptchaToken) {
      toast.error("Please complete the reCAPTCHA verification");
      return;
    }

    setLoading(true);
    try {
      const bodyContent =
        (coverImage.trim() ? `![Cover](${coverImage.trim()})\n\n` : "") +
        content.trim();
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: bodyContent,
          category,
          subcategory: subcategory || undefined,
          recaptchaToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to submit article");
      toast.success("Article submitted for review!");
      router.push("/dashboard/articles");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Write an Article</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Publish professional content for the Hunared community. External links
          use rel=&quot;nofollow&quot;.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Article Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Cover — upload preferred */}
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-6 text-center">
              {coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverImage}
                  alt="Cover"
                  className="mx-auto mb-3 max-h-52 w-full max-w-2xl rounded-lg border border-border/50 object-cover"
                />
              ) : (
                <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground/50 mb-2" />
              )}
              <p className="text-sm font-medium mb-1">Cover image</p>
              <p className="text-xs text-muted-foreground mb-4">
                Upload from your computer or paste an image link
              </p>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 8 * 1024 * 1024) {
                    toast.error("Image must be under 8MB");
                    return;
                  }
                  setUploadingCover(true);
                  try {
                    const { url } = await uploadToCloudinary(
                      file,
                      "hunared/articles"
                    );
                    setCoverImage(url);
                    toast.success("Cover image uploaded");
                  } catch {
                    toast.error("Upload failed");
                  } finally {
                    setUploadingCover(false);
                    e.target.value = "";
                  }
                }}
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  {uploadingCover ? "Uploading…" : "Upload from computer"}
                </Button>
                {coverImage ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCoverImage("")}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
              <input
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Or paste image URL"
                className="mt-3 w-full max-w-md mx-auto h-9 px-3 text-xs rounded-full border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Title <span className="text-destructive">*</span>
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Article title"
                className="w-full h-10 px-3 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {title.length}/120
              </p>
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Category <span className="text-destructive">*</span>
              </label>
              <Select
                value={category}
                onValueChange={(v: string | null) => {
                  if (v) {
                    setCategory(v);
                    setSubcategory("");
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {ARTICLE_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Subcategory (optional)
              </label>
              <Select
                value={subcategory}
                onValueChange={(v: string | null) => {
                  if (v) setSubcategory(v);
                }}
                disabled={!category || subOptions.length === 0}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      category ? "Subcategory" : "Select a category first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {subOptions.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">
                  Content <span className="text-destructive">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="text-xs text-muted-foreground inline-flex items-center gap-1 hover:text-foreground"
                >
                  {showPreview ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide preview
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show preview
                    </>
                  )}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                <button
                  type="button"
                  onClick={addHeading}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 text-xs font-medium hover:bg-muted/60"
                >
                  <Heading2 className="h-3.5 w-3.5" /> Heading
                </button>
                <button
                  type="button"
                  onClick={addBold}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 text-xs font-medium hover:bg-muted/60"
                >
                  <Bold className="h-3.5 w-3.5" /> Bold
                </button>
                <button
                  type="button"
                  onClick={addBullet}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 text-xs font-medium hover:bg-muted/60"
                >
                  <List className="h-3.5 w-3.5" /> Bullet
                </button>
                <button
                  type="button"
                  onClick={addNumbered}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 text-xs font-medium hover:bg-muted/60"
                >
                  <ListOrdered className="h-3.5 w-3.5" /> Numbered
                </button>
                <button
                  type="button"
                  onClick={addLink}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 text-xs font-medium hover:bg-muted/60"
                  title="Links publish with nofollow"
                >
                  <Link2 className="h-3.5 w-3.5" /> Link
                </button>
              </div>
              <div
                className={
                  showPreview ? "grid grid-cols-1 lg:grid-cols-2 gap-3" : ""
                }
              >
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={16}
                  placeholder="Write your article. Use the toolbar for headings, lists, links, and bold text."
                  className="w-full px-3 py-2.5 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-y min-h-[280px]"
                />
                {showPreview ? (
                  <div className="rounded-md border border-border/60 bg-muted/20 p-3 min-h-[280px] overflow-auto">
                    {renderPreview(content)}
                  </div>
                ) : null}
              </div>
            </div>

            {RECAPTCHA_SITE_KEY ? (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                onChange={(token) => setRecaptchaToken(token)}
                onExpired={() => setRecaptchaToken(null)}
              />
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Submitting…" : "Submit article"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
