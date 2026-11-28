"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const QUESTIONS = [
  {
    q: "Which gas do plants absorb for photosynthesis?",
    options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"],
    a: 1,
  },
  {
    q: "What is the capital of Japan?",
    options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
    a: 2,
  },
  {
    q: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    a: 2,
  },
  {
    q: "Which number is a prime?",
    options: ["9", "15", "21", "17"],
    a: 3,
  },
  {
    q: "HSE stands for Health, Safety and…",
    options: ["Energy", "Environment", "Engineering", "Equipment"],
    a: 1,
  },
];

export function QuickTrivia() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = QUESTIONS[i % QUESTIONS.length];

  function answer(idx: number) {
    if (picked != null) return;
    setPicked(idx);
    if (idx === q.a) setScore((s) => s + 1);
  }

  function next() {
    setPicked(null);
    setI((x) => x + 1);
  }

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <p className="text-sm font-semibold leading-snug">{q.q}</p>
      <div className="grid gap-2">
        {q.options.map((opt, idx) => {
          const correct = picked != null && idx === q.a;
          const wrong = picked === idx && idx !== q.a;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => answer(idx)}
              className={cn(
                "rounded-lg border px-3 py-2.5 text-left text-sm transition",
                correct && "border-emerald-500 bg-emerald-500/15",
                wrong && "border-destructive bg-destructive/10",
                picked == null && "hover:bg-muted/60 border-border/60"
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Score {score}</span>
        {picked != null && (
          <Button size="sm" onClick={next}>
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
