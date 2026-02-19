"use client";

import { cn, scoreBg } from "@/lib/utils";

export function ScoreBar({ score, max = 10, label }: { score: number; max?: number; label: string }) {
  const pct = (score / max) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-500">{label}</span>
        <span className="font-mono text-gray-400">{score}<span className="text-gray-600">/{max}</span></span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-1000 ease-out", scoreBg(score))}
          style={{ width: `${pct}%`, opacity: 0.8 }}
        />
      </div>
    </div>
  );
}
