/** Attractive multi-tile game icons (LinkedIn-style puzzle thumbnails). */
export function IconSumbreak({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#0ea5e9" />
      <rect x="5" y="5" width="14" height="14" rx="3" fill="#38bdf8" />
      <rect x="21" y="5" width="14" height="14" rx="3" fill="#e0f2fe" />
      <rect x="5" y="21" width="14" height="14" rx="3" fill="#7dd3fc" />
      <rect x="21" y="21" width="14" height="14" rx="3" fill="#0284c7" />
      <text x="8" y="15" fontSize="8" fontWeight="700" fill="#0c4a6e">4</text>
      <text x="24" y="15" fontSize="8" fontWeight="700" fill="#0369a1">8</text>
      <text x="8" y="31" fontSize="8" fontWeight="700" fill="#0c4a6e">2</text>
      <text x="24" y="31" fontSize="8" fontWeight="700" fill="#e0f2fe">16</text>
    </svg>
  );
}

export function IconMemory({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#f97316" />
      <rect x="6" y="8" width="12" height="12" rx="3" fill="#fdba74" />
      <rect x="22" y="8" width="12" height="12" rx="3" fill="#ffedd5" />
      <rect x="6" y="22" width="12" height="12" rx="3" fill="#fb923c" />
      <rect x="22" y="22" width="12" height="12" rx="3" fill="#c2410c" />
      <circle cx="12" cy="14" r="2.5" fill="#ea580c" />
      <circle cx="28" cy="14" r="2.5" fill="#ea580c" />
      <circle cx="12" cy="28" r="2.5" fill="#ffedd5" />
      <circle cx="28" cy="28" r="2.5" fill="#fdba74" />
    </svg>
  );
}

export function IconWords({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#eab308" />
      <rect x="5" y="5" width="14" height="14" rx="3" fill="#fef08a" />
      <rect x="21" y="5" width="14" height="14" rx="3" fill="#facc15" />
      <rect x="5" y="21" width="14" height="14" rx="3" fill="#ca8a04" />
      <rect x="21" y="21" width="14" height="14" rx="3" fill="#fde047" />
      <text x="8" y="15" fontSize="9" fontWeight="800" fill="#713f12">W</text>
      <text x="24" y="15" fontSize="9" fontWeight="800" fill="#713f12">E</text>
      <text x="8" y="31" fontSize="9" fontWeight="800" fill="#fef9c3">D</text>
      <text x="24" y="31" fontSize="9" fontWeight="800" fill="#713f12">N</text>
    </svg>
  );
}

export function IconSudoku({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#f43f5e" />
      <rect x="5" y="5" width="14" height="14" rx="3" fill="#fda4af" />
      <rect x="21" y="5" width="14" height="14" rx="3" fill="#ffe4e6" />
      <rect x="5" y="21" width="14" height="14" rx="3" fill="#fb7185" />
      <rect x="21" y="21" width="14" height="14" rx="3" fill="#be123c" />
      <text x="9" y="15" fontSize="9" fontWeight="800" fill="#881337">1</text>
      <text x="25" y="15" fontSize="9" fontWeight="800" fill="#9f1239">3</text>
      <text x="9" y="31" fontSize="9" fontWeight="800" fill="#fff1f2">2</text>
      <text x="25" y="31" fontSize="9" fontWeight="800" fill="#fecdd3">4</text>
    </svg>
  );
}

export function IconColors({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#10b981" />
      <rect x="5" y="5" width="14" height="14" rx="3" fill="#34d399" />
      <rect x="21" y="5" width="14" height="14" rx="3" fill="#a7f3d0" />
      <rect x="5" y="21" width="14" height="14" rx="3" fill="#059669" />
      <rect x="21" y="21" width="14" height="14" rx="3" fill="#6ee7b7" />
    </svg>
  );
}

export function IconTrivia({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#06b6d4" />
      <circle cx="20" cy="18" r="10" fill="#a5f3fc" />
      <text x="16" y="23" fontSize="12" fontWeight="800" fill="#0e7490">?</text>
      <rect x="12" y="30" width="16" height="4" rx="2" fill="#22d3ee" />
    </svg>
  );
}

export function IconGeneric({
  className = "h-10 w-10",
  colors = ["#6366f1", "#a5b4fc", "#c7d2fe", "#4338ca"],
  letter = "G",
}: {
  className?: string;
  colors?: [string, string, string, string] | string[];
  letter?: string;
}) {
  const [a, b, c, d] = colors;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill={a} />
      <rect x="5" y="5" width="14" height="14" rx="3" fill={b} />
      <rect x="21" y="5" width="14" height="14" rx="3" fill={c} />
      <rect x="5" y="21" width="14" height="14" rx="3" fill={c} />
      <rect x="21" y="21" width="14" height="14" rx="3" fill={d} />
      <text x="15" y="24" fontSize="11" fontWeight="800" fill="#fff">
        {letter}
      </text>
    </svg>
  );
}
