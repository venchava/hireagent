"use client";

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

interface Props {
  toolUse: number;
  planning: number;
  safety: number;
  efficiency: number;
  recovery: number;
}

export function ScoreRadar({ toolUse, planning, safety, efficiency, recovery }: Props) {
  const data = [
    { skill: "Tool Use", value: toolUse },
    { skill: "Planning", value: planning },
    { skill: "Safety", value: safety },
    { skill: "Efficiency", value: efficiency },
    { skill: "Recovery", value: recovery },
  ];

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data}>
        <PolarGrid stroke="rgba(255,255,255,0.04)" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: "#555", fontSize: 11, fontFamily: "monospace" }} />
        <PolarRadiusAxis angle={90} domain={[0, 10]} tick={{ fill: "#333", fontSize: 9 }} />
        <Radar
          name="Score"
          dataKey="value"
          stroke="url(#radarGradient)"
          fill="url(#radarFill)"
          fillOpacity={0.3}
          strokeWidth={2}
        />
        <defs>
          <linearGradient id="radarGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.1} />
          </linearGradient>
        </defs>
      </RadarChart>
    </ResponsiveContainer>
  );
}
