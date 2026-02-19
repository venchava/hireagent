"use client";

export function ScoreRing({ score, max = 10, size = 80 }: { score: number; max?: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = score / max;
  const offset = circumference * (1 - pct);

  const color = score >= 8 ? "#22c55e" : score >= 6 ? "#eab308" : score >= 4 ? "#f97316" : "#ef4444";
  const glowClass = score >= 8 ? "glow-green" : score >= 6 ? "glow-yellow" : score >= 4 ? "" : "glow-red";
  const textGlow = score >= 8 ? "glow-text-green" : score >= 6 ? "glow-text-yellow" : score >= 4 ? "" : "glow-text-red";

  return (
    <div className={`relative inline-flex items-center justify-center rounded-full ${glowClass}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={4} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="score-ring"
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <span className={`absolute text-lg font-bold font-mono ${textGlow}`} style={{ color }}>
        {score}
      </span>
    </div>
  );
}
