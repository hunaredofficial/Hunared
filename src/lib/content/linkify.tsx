import type { ReactNode } from "react";

const URL_RE =
  /(https?:\/\/[^\s<>"')\]]+|www\.[^\s<>"')\]]+)/gi;

/** Split text into nodes; external URLs become <a rel="nofollow noopener noreferrer"> */
export function linkifyText(text: string, keyPrefix = "l"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(URL_RE.source, "gi");
  let i = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(text.slice(last, m.index));
    }
    let href = m[0];
    if (href.startsWith("www.")) href = `https://${href}`;
    // strip trailing punctuation
    href = href.replace(/[.,;:!?)]+$/, "");
    const label = m[0].replace(/[.,;:!?)]+$/, "");
    nodes.push(
      <a
        key={`${keyPrefix}-${i++}`}
        href={href}
        target="_blank"
        rel="nofollow noopener noreferrer"
        className="text-primary underline underline-offset-2 hover:opacity-90 break-all"
      >
        {label}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length ? nodes : [text];
}
