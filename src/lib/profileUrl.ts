/**
 * Public profile URLs — foundation identity for Hunared.
 * Prefer username when available; fall back to id.
 */
export function profilePath(user: {
  id?: string | null;
  username?: string | null;
} | null | undefined): string | null {
  if (!user) return null;
  const u = (user.username || "").trim().replace(/^@/, "");
  if (u) return `/u/${encodeURIComponent(u)}`;
  if (user.id) return `/u/${encodeURIComponent(user.id)}`;
  return null;
}
