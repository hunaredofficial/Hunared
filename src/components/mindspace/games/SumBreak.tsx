"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SIZE = 3;
const START = [1, 1, 2, 2, 4, 4, 8, 16, 32];

function colorFor(n: number) {
  if (n <= 1) return "bg-violet-400 text-white";
  if (n === 2) return "bg-sky-400 text-white";
  if (n === 4) return "bg-cyan-400 text-slate-900";
  if (n === 8) return "bg-teal-400 text-slate-900";
  if (n === 16) return "bg-lime-400 text-slate-900";
  if (n === 32) return "bg-yellow-400 text-slate-900";
  if (n === 64) return "bg-amber-400 text-slate-900";
  if (n >= 128) return "bg-orange-500 text-white";
  return "bg-muted text-foreground";
}

function neighbors(i: number) {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out: number[] = [];
  if (r > 0) out.push(i - SIZE);
  if (r < SIZE - 1) out.push(i + SIZE);
  if (c > 0) out.push(i - 1);
  if (c < SIZE - 1) out.push(i + 1);
  return out;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function SumBreak() {
  const [cells, setCells] = useState<(number | null)[]>(() => shuffle(START));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [msg, setMsg] = useState("Tap two identical neighbors to merge");

  const remaining = useMemo(
    () => cells.filter((c) => c != null).length,
    [cells]
  );
  const won = remaining === 1;

  const reset = useCallback(() => {
    setCells(shuffle(START));
    setSelected(null);
    setMoves(0);
    setMsg("Tap two identical neighbors to merge");
  }, []);

  function onCell(i: number) {
    if (won) return;
    const v = cells[i];
    if (v == null) return;

    if (selected == null) {
      setSelected(i);
      setMsg("Select a matching neighbor");
      return;
    }
    if (selected === i) {
      setSelected(null);
      setMsg("Tap two identical neighbors to merge");
      return;
    }

    const a = cells[selected];
    const b = cells[i];
    if (a == null || b == null || a !== b) {
      setSelected(i);
      setMsg("Numbers must match");
      return;
    }
    if (!neighbors(selected).includes(i)) {
      setSelected(i);
      setMsg("Tiles must be neighbors");
      return;
    }

    // merge into i, clear selected
    const next = [...cells];
    next[i] = a * 2;
    next[selected] = null;
    setCells(next);
    setSelected(null);
    setMoves((m) => m + 1);
    const left = next.filter((c) => c != null).length;
    setMsg(left === 1 ? "Great — one number remains!" : "Merged!");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <p className="text-muted-foreground">{msg}</p>
        <p className="text-xs font-medium">
          Moves {moves} · Left {remaining}
        </p>
      </div>

      <div className="mx-auto grid grid-cols-3 gap-2 max-w-[280px]">
        {cells.map((v, i) => (
          <button
            key={i}
            type="button"
            disabled={v == null || won}
            onClick={() => onCell(i)}
            className={cn(
              "aspect-square rounded-xl text-xl font-bold transition shadow-sm",
              v == null
                ? "bg-transparent border border-dashed border-border/40 cursor-default"
                : colorFor(v),
              selected === i && "ring-2 ring-offset-2 ring-primary ring-offset-background"
            )}
          >
            {v ?? ""}
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-2">
        <Button size="sm" variant="outline" onClick={reset}>
          Restart
        </Button>
        {won && (
          <span className="text-sm font-semibold text-emerald-500 self-center">
            Cleared!
          </span>
        )}
      </div>

      <p className="text-[11px] text-center text-muted-foreground">
        Merge identical neighbors until one number remains.
      </p>
    </div>
  );
}
