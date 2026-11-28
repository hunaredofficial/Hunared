"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLORS = [
  { name: "Red", className: "bg-red-500" },
  { name: "Blue", className: "bg-blue-500" },
  { name: "Green", className: "bg-emerald-500" },
  { name: "Yellow", className: "bg-yellow-400 text-slate-900" },
  { name: "Purple", className: "bg-violet-500" },
  { name: "Orange", className: "bg-orange-500" },
];

function pick() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function ColorMatch() {
  const [target, setTarget] = useState(pick);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [msg, setMsg] = useState("Tap the matching color");

  const options = useMemo(() => {
    const others = COLORS.filter((c) => c.name !== target.name);
    const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    return [...shuffled, target].sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, target.name]);

  function choose(name: string) {
    if (name === target.name) {
      setScore((s) => s + 1);
      setMsg("Correct!");
    } else {
      setMsg("Try again — look at the label");
    }
    const next = pick();
    setTarget(next);
    setRound((r) => r + 1);
  }

  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-muted-foreground">{msg}</p>
      <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-muted/40 px-4 py-1.5 text-sm font-semibold">
        Find: <span className="text-primary">{target.name}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto">
        {options.map((c) => (
          <button
            key={c.name + round}
            type="button"
            onClick={() => choose(c.name)}
            className={cn(
              "h-16 rounded-xl text-sm font-bold text-white shadow-sm transition hover:scale-[1.02]",
              c.className
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Score {score} · Round {round}
      </p>
      <Button size="sm" variant="outline" onClick={() => { setScore(0); setRound(1); setMsg("Tap the matching color"); }}>
        Reset
      </Button>
    </div>
  );
}
