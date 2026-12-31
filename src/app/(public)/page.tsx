import { redirect } from "next/navigation";

/**
 * People directory — same data as /candidates, branded as People.
 * Preserves search query params.
 */
export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string" && v) q.set(k, v);
    else if (Array.isArray(v) && v[0]) q.set(k, v[0]);
  }
  const qs = q.toString();
  redirect(qs ? `/candidates?${qs}` : "/candidates");
}
