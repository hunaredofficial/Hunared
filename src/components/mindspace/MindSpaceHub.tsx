"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Brain,
  Grid3X3,
  Layers,
  Lightbulb,
  Palette,
  Puzzle,
  Search,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MemoryMatch } from "./games/MemoryMatch";
import { SlidingPuzzle } from "./games/SlidingPuzzle";
import { SudokuMini } from "./games/SudokuMini";
import { WordSearch } from "./games/WordSearch";
import { PatternGame } from "./games/PatternGame";
import { MiniCrossword } from "./games/MiniCrossword";
import { JigsawMini } from "./games/JigsawMini";
import { SumBreak } from "./games/SumBreak";
import { ColorMatch } from "./games/ColorMatch";
import { QuickTrivia } from "./games/QuickTrivia";

const GAMES = [
  {
    id: "sumbreak",
    name: "Sumbreak",
    desc: "Merge identical neighbors",
    time: "4 min",
    gradient: "from-sky-500 to-blue-600",
    icon: Layers,
  },
  {
    id: "memory",
    name: "Memory Match",
    desc: "Find matching pairs",
    time: "3 min",
    gradient: "from-orange-500 to-amber-600",
    icon: Sparkles,
  },
  {
    id: "words",
    name: "Word Search",
    desc: "Find hidden words",
    time: "5 min",
    gradient: "from-amber-500 to-yellow-600",
    icon: Search,
  },
  {
    id: "sudoku",
    name: "Sudoku",
    desc: "Mini 4×4 logic grid",
    time: "5 min",
    gradient: "from-rose-500 to-pink-600",
    icon: Grid3X3,
  },
  {
    id: "slide",
    name: "Sliding Puzzle",
    desc: "Order the tiles",
    time: "4 min",
    gradient: "from-teal-500 to-cyan-600",
    icon: Shuffle,
  },
  {
    id: "pattern",
    name: "Patterns",
    desc: "Next number in series",
    time: "3 min",
    gradient: "from-violet-500 to-purple-600",
    icon: Lightbulb,
  },
  {
    id: "crossword",
    name: "Crossword",
    desc: "Mini clue challenge",
    time: "4 min",
    gradient: "from-fuchsia-500 to-pink-600",
    icon: Puzzle,
  },
  {
    id: "jigsaw",
    name: "Jigsaw",
    desc: "Swap tiles to restore",
    time: "4 min",
    gradient: "from-indigo-500 to-blue-700",
    icon: Puzzle,
  },
  {
    id: "colors",
    name: "Color Match",
    desc: "Match the color name",
    time: "2 min",
    gradient: "from-emerald-500 to-green-600",
    icon: Palette,
  },
  {
    id: "trivia",
    name: "Quick Trivia",
    desc: "General knowledge",
    time: "3 min",
    gradient: "from-cyan-500 to-sky-600",
    icon: Brain,
  },
] as const;

type GameId = (typeof GAMES)[number]["id"];

export function MindSpaceHub() {
  const sp = useSearchParams();
  const initial = (sp.get("game") as GameId) || "sumbreak";
  const [active, setActive] = useState<GameId>(
    GAMES.some((g) => g.id === initial) ? initial : "sumbreak"
  );

  const panel = useMemo(() => {
    switch (active) {
      case "sumbreak":
        return <SumBreak />;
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
      case "colors":
        return <ColorMatch />;
      case "trivia":
        return <QuickTrivia />;
      default:
        return <SumBreak />;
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
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Take a Break. Refresh Your Mind.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Short puzzles between opportunities — play any game below.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {GAMES.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActive(g.id)}
              className={cn(
                "rounded-2xl border p-3 text-left transition overflow-hidden",
                active === g.id
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border/50 hover:border-border"
              )}
            >
              <div
                className={cn(
                  "h-12 w-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center mb-2 shadow-md",
                  g.gradient
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <span className="block text-sm font-semibold">{g.name}</span>
              <span className="block text-[11px] text-muted-foreground mt-0.5">
                {g.desc}
              </span>
              <span className="inline-block mt-1.5 text-[10px] font-medium text-muted-foreground">
                {g.time}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/40">
          <div className="flex items-center gap-3">
            {activeMeta && (
              <div
                className={cn(
                  "h-10 w-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center",
                  activeMeta.gradient
                )}
              >
                <activeMeta.icon className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold">{activeMeta?.name}</p>
              <p className="text-[11px] text-muted-foreground">{activeMeta?.desc}</p>
            </div>
          </div>
          <span className="rounded-full border border-border/50 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
            Playing
          </span>
        </div>
        {panel}
      </div>
    </div>
  );
}
