"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Brain } from "lucide-react";
import { cn } from "@/lib/utils";
import { MemoryMatch } from "./games/MemoryMatch";
import { SlidingPuzzle } from "./games/SlidingPuzzle";
import { SudokuMini } from "./games/SudokuMini";
import { WordSearch } from "./games/WordSearch";
import { PatternGame } from "./games/PatternGame";
import { MiniCrossword } from "./games/MiniCrossword";
import { JigsawMini } from "./games/JigsawMini";

const GAMES = [
  { id: "sudoku", name: "Sudoku", desc: "Mini 4×4 logic grid", chip: "mindspace-chip-violet", time: "5 min" },
  { id: "memory", name: "Memory Match", desc: "Find matching pairs", chip: "mindspace-chip-blue", time: "3 min" },
  { id: "slide", name: "Sliding Puzzle", desc: "Order the tiles", chip: "mindspace-chip-teal", time: "4 min" },
  { id: "words", name: "Word Search", desc: "Find hidden words", chip: "mindspace-chip-emerald", time: "5 min" },
  { id: "pattern", name: "Patterns", desc: "Next number in series", chip: "mindspace-chip-orange", time: "3 min" },
  { id: "crossword", name: "Crossword", desc: "Mini clue challenge", chip: "mindspace-chip-coral", time: "4 min" },
  { id: "jigsaw", name: "Jigsaw", desc: "Swap tiles to restore", chip: "mindspace-chip-violet", time: "4 min" },
] as const;

type GameId = (typeof GAMES)[number]["id"];

export function MindSpaceHub() {
  const sp = useSearchParams();
  const initial = (sp.get("game") as GameId) || "memory";
  const [active, setActive] = useState<GameId>(
    GAMES.some((g) => g.id === initial) ? initial : "memory"
  );

  const panel = useMemo(() => {
    switch (active) {
      case "sudoku":
        return <SudokuMini />;
      case "memory":
        return <MemoryMatch />;
      case "slide":
        return <SlidingPuzzle />;
      case "words":
        return <WordSearch />;
      case "pattern":
        return <PatternGame />;
      case "crossword":
        return <MiniCrossword />;
      case "jigsaw":
        return <JigsawMini />;
      default:
        return <MemoryMatch />;
    }
  }, [active]);

  const activeMeta = GAMES.find((g) => g.id === active);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-300 mb-3">
          <Brain className="h-3.5 w-3.5" />
          Hunared MindSpace
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-200 via-sky-200 to-emerald-200 bg-clip-text text-transparent">
          Take a Break. Refresh Your Mind.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Short, focused puzzles for a mental reset between opportunities —
          no account required to play.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 mb-6">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActive(g.id)}
            className={cn(
              "rounded-2xl border p-3 text-left transition mindspace-card",
              active === g.id
                ? "ring-2 ring-violet-400/50 border-violet-400/40"
                : "hover:border-border-strong opacity-95 hover:opacity-100"
            )}
          >
            <span
              className={cn(
                "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold mb-2",
                g.chip
              )}
            >
              {g.time}
            </span>
            <span className="block text-sm font-semibold text-foreground">{g.name}</span>
            <span className="block text-[11px] text-muted-foreground mt-0.5">{g.desc}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/90 p-4 sm:p-6 shadow-lg surface-elevated">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/40">
          <div>
            <p className="text-sm font-semibold">{activeMeta?.name}</p>
            <p className="text-[11px] text-muted-foreground">{activeMeta?.desc}</p>
          </div>
          <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", activeMeta?.chip)}>
            Playing
          </span>
        </div>
        {panel}
      </div>
    </div>
  );
}
