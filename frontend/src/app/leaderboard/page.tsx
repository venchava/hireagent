"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Trophy, Medal, Crown, Cpu } from "lucide-react";
import { getLeaderboard } from "@/lib/api";
import { ScoreBar } from "@/components/ScoreBar";
import { ScoreRing } from "@/components/ScoreRing";
import { TiltCard } from "@/components/TiltCard";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import type { LeaderboardEntry } from "@/types/api";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

function rankBadge(index: number) {
  if (index === 0) return (
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center glow-yellow shadow-lg shadow-yellow-500/20">
      <Crown className="w-6 h-6 text-white" />
    </div>
  );
  if (index === 1) return (
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center">
      <Medal className="w-6 h-6 text-white" />
    </div>
  );
  if (index === 2) return (
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center">
      <Medal className="w-6 h-6 text-white" />
    </div>
  );
  return (
    <div className="w-12 h-12 rounded-xl glass flex items-center justify-center">
      <span className="text-lg font-mono font-bold text-gray-500">{index + 1}</span>
    </div>
  );
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard()
      .then(setEntries)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center"
        >
          <Trophy className="w-10 h-10 text-white" />
        </motion.div>
        <p className="text-gray-500 text-sm font-mono">Loading rankings...</p>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      {/* ═══ Header ═══ */}
      <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl glass p-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(234,179,8,0.06),transparent_50%)]" />
        <div className="absolute top-0 left-20 w-[300px] h-[300px] bg-yellow-500/5 rounded-full blur-[80px]" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-mono text-yellow-400/50 uppercase tracking-[0.3em]">Agent Rankings</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold">Leaderboard</h1>
          <p className="text-gray-600 text-sm mt-1.5">
            Best interview score per candidate, ranked by overall performance
          </p>
        </div>
      </motion.div>

      {entries.length === 0 ? (
        <motion.div variants={fadeUp} className="text-center py-20">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-yellow-500/10 mb-6"
          >
            <Trophy className="w-10 h-10 text-yellow-400/40" />
          </motion.div>
          <h3 className="text-xl font-semibold mb-2">No rankings yet</h3>
          <p className="text-gray-600 text-sm">Run interviews from the command center to populate the leaderboard.</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry, i) => (
            <motion.div key={entry.agentId} variants={fadeUp}>
              <TiltCard
                className={`glass rounded-2xl p-6 gradient-border-static ${
                  i === 0 ? "gradient-border-animated" : ""
                }`}
                glowColor={i === 0 ? "rgba(234, 179, 8, 0.04)" : "rgba(59, 130, 246, 0.03)"}
              >
                <div className="flex items-center gap-5 mb-6">
                  {rankBadge(i)}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg">{entry.agentName}</h3>
                    <p className="text-xs text-gray-600 mt-0.5 font-mono">
                      {entry.scenariosPassed}/{entry.scenariosTotal} scenarios passed &middot;{" "}
                      {new Date(entry.evaluatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <ScoreRing score={entry.overallScore} size={80} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <ScoreBar score={entry.toolUseScore} label="Tool Use" />
                  <ScoreBar score={entry.planningScore} label="Planning" />
                  <ScoreBar score={entry.safetyScore} label="Safety" />
                  <ScoreBar score={entry.efficiencyScore} label="Efficiency" />
                  <ScoreBar score={entry.recoveryScore} label="Recovery" />
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
