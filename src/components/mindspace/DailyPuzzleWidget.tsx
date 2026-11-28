"use client";

import Link from "next/link";
import { Brain, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const DAILY = [
  { id: "sudoku", name: "Sudoku", blurb: "Logic grid · 5 min", accent: "from-violet-600/30 via-card to-card border-violet-500/30" },
  { id: "memory", name: "Memory Match", blurb: "Focus · 3 min", accent: "from-sky-600/30 via-card to-card border-sky-500/30" },
  { id: "slide", name: "Sliding Puzzle", blurb: "Spatial · 4 min", accent: "from-teal-600/30 via-card to-card border-teal-500/30" },
  { id: "words", name: "Word Search", blurb: "Vocabulary · 5 min", accent: "from-emerald-600/30 via-card to-card border-emerald-500/30" },
  { id: "pattern", name: "Patterns", blurb: "Reasoning · 3 min", accent: "from-orange-600/30 via-card to-card border-orange-500/30" },
  { id: "crossword", name: "Crossword", blurb: "Clues · 4 min", accent: "from-rose-600/30 via-card to-card border-rose-500/30" },
  { id: "jigsaw", name: "Jigsaw", blurb: "Spatial · 4 min", accent: "from-indigo-600/30 via-card to-card border-indigo-500/30" },
];

function dayIndex() {
  const d = new Date();
  return (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % DAILY.length;
}

export function DailyPuzzleWidget() {
  const puzzle = DAILY[dayIndex()];

  return (
    <div
      className={`rounded-2xl border bg-gradient-to-br p-4 shadow-sm ${puzzle.accent}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="h-8 w-8 rounded-xl bg-violet-500/20 flex items-center justify-center">
          <Brain className="h-4 w-4 text-violet-300" />
        </div>
        <p className="text-sm font-semibold">MindSpace · Daily</p>
      </div>
      <p className="text-base font-bold text-foreground tracking-tight">{puzzle.name}</p>
      <p className="text-xs text-muted-foreground mb-3">{puzzle.blurb}</p>
      <Button size="sm" className="w-full h-9 rounded-xl font-semibold bg-violet-500 hover:bg-violet-500/90 text-white" asChild>
        <Link href={`/mindspace?game=${puzzle.id}`}>
          <Play className="h-3.5 w-3.5 mr-1.5" />
          Play today&apos;s puzzle
        </Link>
      </Button>
      <Link
        href="/mindspace"
        className="mt-2 block text-center text-[11px] font-medium text-violet-300 hover:underline"
      >
        Explore all games
      </Link>
    </div>
  );
}
