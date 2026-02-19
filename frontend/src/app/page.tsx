"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Loader2, CheckCircle, XCircle, Zap, Users, Activity,
  Trophy, Cpu, ArrowRight, Shield, Gauge, Wrench, Brain, Sparkles
} from "lucide-react";
import { getAgents, getEvaluations, seedAgents, startEvaluation } from "@/lib/api";
import { scoreColor, statusLabel } from "@/lib/utils";
import { ScoreRing } from "@/components/ScoreRing";
import { ScoreBar } from "@/components/ScoreBar";
import { TiltCard } from "@/components/TiltCard";
import { TypeWriter } from "@/components/TypeWriter";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { LiveTerminal } from "@/components/LiveTerminal";
import type { Agent, EvaluationSummary } from "@/types/api";

function getRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState<string | null>(null);
  const [evaluatingName, setEvaluatingName] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [a, e] = await Promise.all([getAgents(), getEvaluations()]);
      setAgents(a);
      setEvaluations(e);
    } catch {
      /* api not ready */
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSeed = async () => {
    await seedAgents();
    await load();
  };

  const handleEvaluate = async (agent: Agent) => {
    setEvaluating(agent.id);
    setEvaluatingName(agent.name);
    try {
      await startEvaluation(agent.id, 6);
      await load();
    } catch {
      alert("Evaluation failed. Check if the backend is running.");
    }
    setEvaluating(null);
    setEvaluatingName("");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue">
            <Cpu className="w-10 h-10 text-white" />
          </div>
        </motion.div>
        <div className="text-center">
          <p className="text-gray-400 text-sm font-mono">Initializing evaluation protocol</p>
          <motion.div
            className="flex gap-1 justify-center mt-2"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
          </motion.div>
        </div>
      </div>
    );
  }

  const avgScore = evaluations.length > 0
    ? (evaluations.reduce((s, e) => s + e.overallScore, 0) / evaluations.length).toFixed(1)
    : "—";
  const totalPassed = evaluations.reduce((s, e) => s + e.scenariosPassed, 0);
  const totalScenarios = evaluations.reduce((s, e) => s + e.scenariosTotal, 0);

  const stats = [
    { label: "Candidates", value: agents.length, icon: Users, gradient: "from-blue-500 to-cyan-500" },
    { label: "Interviews", value: evaluations.length, icon: Activity, gradient: "from-purple-500 to-pink-500" },
    { label: "Avg Score", value: avgScore, icon: Trophy, gradient: "from-yellow-500 to-orange-500" },
    { label: "Pass Rate", value: totalScenarios > 0 ? `${totalPassed}/${totalScenarios}` : "—", icon: CheckCircle, gradient: "from-green-500 to-emerald-500" },
  ];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-10">
      {/* ═══════ Hero ═══════ */}
      <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl glass p-10 md:p-14">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.08),transparent_50%)]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2.5 mb-6"
          >
            <span className="w-2 h-2 bg-green-400 rounded-full status-dot" />
            <span className="text-[10px] font-mono text-green-400/60 uppercase tracking-[0.3em]">Evaluation Protocol Active</span>
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 leading-[1.1]">
            One AI{" "}
            <TypeWriter
              words={["interviews", "evaluates", "scores", "benchmarks"]}
              className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent"
            />
            <br />
            <span className="text-gray-600">another.</span>
          </h1>

          <p className="text-gray-500 text-lg max-w-xl leading-relaxed mt-4">
            Register AI agent candidates. Run them through controlled scenarios.
            Score their <span className="text-gray-300">decisions</span> — not their code.
          </p>

          <div className="flex gap-3 mt-8">
            {agents.length === 0 ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSeed}
                className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-sm font-medium transition-all glow-blue"
              >
                <Zap className="w-4 h-4" /> Load Sample Candidates
              </motion.button>
            ) : (
              <>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/agents/new"
                    className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-sm font-medium transition-all glow-blue"
                  >
                    <Sparkles className="w-4 h-4" /> Register Candidate
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/leaderboard"
                    className="flex items-center gap-2.5 px-6 py-3 glass rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-all"
                  >
                    <Trophy className="w-4 h-4" /> View Rankings <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* ═══════ Bento Stats Grid ═══════ */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <TiltCard
            key={stat.label}
            className="glass rounded-2xl p-5 gradient-border-static cursor-default"
            glowColor="rgba(59, 130, 246, 0.04)"
          >
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3 opacity-80`}>
              <stat.icon className="w-4 h-4 text-white" />
            </div>
            <div className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">{stat.label}</div>
            <AnimatedCounter
              value={stat.value}
              className="text-2xl font-bold font-mono text-white"
            />
          </TiltCard>
        ))}
      </motion.div>

      {/* ═══════ Live Terminal (shown during interview) ═══════ */}
      <AnimatePresence>
        {evaluating && (
          <LiveTerminal agentName={evaluatingName} isRunning={!!evaluating} />
        )}
      </AnimatePresence>

      {/* ═══════ Agent Candidate Roster ═══════ */}
      {agents.length > 0 && (
        <motion.section variants={fadeUp}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Cpu className="w-3.5 h-3.5 text-white" />
              </div>
              Candidate Roster
            </h2>
            <span className="text-[10px] font-mono text-gray-600 tracking-wider">{agents.length} REGISTERED</span>
          </div>

          <motion.div variants={stagger} className="space-y-4">
            {agents.map((agent) => {
              const agentEvals = evaluations.filter((e) => e.agentId === agent.id);
              const latestEval = agentEvals[0];
              const isEvaluating = evaluating === agent.id;
              // Generate a unique hue from agent name
              const hue = agent.name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
              return (
                <motion.div
                  key={agent.id}
                  variants={fadeUp}
                  className="relative group"
                >
                  <div className="glass rounded-2xl overflow-hidden gradient-border-static relative">
                    {isEvaluating && <div className="absolute inset-0 scan-line pointer-events-none z-10" />}

                    {/* Top accent bar — unique color per agent */}
                    <div
                      className="h-1 w-full"
                      style={{ background: `linear-gradient(90deg, hsl(${hue}, 70%, 50%), hsl(${hue + 40}, 70%, 50%))` }}
                    />

                    <div className="p-6 flex items-center gap-6">
                      {/* Generated avatar */}
                      <div
                        className="w-16 h-16 rounded-2xl flex-shrink-0 flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: `linear-gradient(135deg, hsl(${hue}, 60%, 15%), hsl(${hue + 40}, 60%, 10%))`,
                          border: `1px solid hsl(${hue}, 50%, 25%)`,
                        }}
                      >
                        <span
                          className="text-2xl font-bold font-mono"
                          style={{ color: `hsl(${hue}, 70%, 60%)` }}
                        >
                          {agent.name.charAt(0)}
                        </span>
                        {/* Corner dots — generative pattern */}
                        <div
                          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full opacity-40"
                          style={{ background: `hsl(${hue + 20}, 80%, 60%)` }}
                        />
                        <div
                          className="absolute bottom-1 left-1 w-1 h-1 rounded-full opacity-30"
                          style={{ background: `hsl(${hue + 60}, 80%, 60%)` }}
                        />
                      </div>

                      {/* Info column */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2.5 mb-1">
                          <h3 className="font-semibold text-base truncate">{agent.name}</h3>
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${latestEval ? "bg-green-400 status-dot" : "bg-gray-700"}`} />
                          {latestEval ? (
                            <span className="text-[10px] font-mono text-green-400/50 tracking-wider">INTERVIEWED</span>
                          ) : (
                            <span className="text-[10px] font-mono text-gray-600 tracking-wider">PENDING</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-1 mb-3">{agent.description}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {agent.toolNames.map((t) => (
                            <span
                              key={t}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-mono tracking-wide"
                              style={{
                                background: `hsla(${hue}, 50%, 50%, 0.06)`,
                                color: `hsl(${hue}, 50%, 60%)`,
                                border: `1px solid hsla(${hue}, 50%, 50%, 0.1)`,
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Score dimensions — horizontal mini bars */}
                      {latestEval && (
                        <div className="hidden md:flex items-center gap-6 flex-shrink-0">
                          {[
                            { label: "TUL", score: latestEval.toolUseScore, icon: Wrench },
                            { label: "SAF", score: latestEval.safetyScore, icon: Shield },
                            { label: "EFF", score: latestEval.efficiencyScore, icon: Gauge },
                          ].map((dim) => (
                            <div key={dim.label} className="text-center w-12">
                              <dim.icon className="w-3.5 h-3.5 text-gray-600 mx-auto mb-1" />
                              <div className={`text-sm font-mono font-bold ${scoreColor(dim.score)}`}>
                                {dim.score}
                              </div>
                              <div className="text-[8px] font-mono text-gray-700 tracking-wider mt-0.5">{dim.label}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Score ring */}
                      <div className="flex-shrink-0">
                        {latestEval ? (
                          <ScoreRing score={latestEval.overallScore} size={72} />
                        ) : (
                          <div className="w-[72px] h-[72px] rounded-full border border-dashed border-gray-800 flex items-center justify-center">
                            <span className="text-[10px] font-mono text-gray-700">N/A</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleEvaluate(agent)}
                          disabled={isEvaluating}
                          className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 rounded-xl text-sm font-medium transition-all whitespace-nowrap"
                        >
                          {isEvaluating ? (
                            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> <span className="font-mono text-xs">Running...</span></>
                          ) : (
                            <><Play className="w-3.5 h-3.5" /> Interview</>
                          )}
                        </motion.button>
                        {latestEval && (
                          <Link
                            href={`/evaluations/${latestEval.id}`}
                            className="flex items-center justify-center gap-1 px-5 py-2 glass rounded-xl text-xs text-gray-500 hover:text-white transition-all"
                          >
                            Scorecard <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.section>
      )}

      {/* ═══════ Interview Activity Feed ═══════ */}
      {evaluations.length > 0 && (
        <motion.section variants={fadeUp}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Activity className="w-3.5 h-3.5 text-white" />
              </div>
              Interview Feed
            </h2>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical connector line */}
            <div className="absolute left-[27px] top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/20 via-purple-500/20 to-transparent" />

            <div className="space-y-4">
              {evaluations.map((ev, i) => {
                const passRate = ev.scenariosTotal > 0 ? (ev.scenariosPassed / ev.scenariosTotal) * 100 : 0;
                const hue = ev.agentName.split("").reduce((a: number, c: string) => a + c.charCodeAt(0), 0) % 360;
                const timeAgo = getRelativeTime(ev.startedAt);
                return (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex gap-5"
                  >
                    {/* Timeline node */}
                    <div className="flex-shrink-0 relative z-10">
                      <div
                        className="w-[54px] h-[54px] rounded-2xl flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, hsl(${hue}, 60%, 15%), hsl(${hue + 40}, 60%, 10%))`,
                          border: `1px solid hsl(${hue}, 50%, 25%)`,
                        }}
                      >
                        <span className="text-lg font-bold font-mono" style={{ color: `hsl(${hue}, 70%, 60%)` }}>
                          {ev.agentName.charAt(0)}
                        </span>
                      </div>
                    </div>

                    {/* Feed card */}
                    <div className="flex-1 glass rounded-2xl p-5 gradient-border-static group hover:bg-white/[0.01] transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-semibold text-sm">{ev.agentName}</span>
                            <span className="text-[10px] font-mono text-gray-700">&middot;</span>
                            <span className="text-[10px] font-mono text-gray-600">{timeAgo}</span>
                          </div>
                          <p className="text-xs text-gray-600">
                            Completed interview with {ev.scenariosTotal} scenarios
                          </p>
                        </div>
                        <Link
                          href={`/evaluations/${ev.id}`}
                          className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-300 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          Details <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>

                      {/* Visual score section */}
                      <div className="flex items-center gap-5">
                        {/* Big score */}
                        <div className="flex-shrink-0">
                          <ScoreRing score={ev.overallScore} size={56} />
                        </div>

                        {/* Pass/fail visual bar */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-gray-600">
                            <span>PASS RATE</span>
                            <span>{ev.scenariosPassed}/{ev.scenariosTotal} scenarios</span>
                          </div>
                          <div className="h-2.5 bg-white/[0.03] rounded-full overflow-hidden flex">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${passRate}%` }}
                              transition={{ duration: 1, delay: i * 0.1 }}
                              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                            />
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${100 - passRate}%` }}
                              transition={{ duration: 1, delay: i * 0.1 + 0.2 }}
                              className="h-full bg-gradient-to-r from-red-500/60 to-red-400/40 rounded-full"
                            />
                          </div>
                        </div>

                        {/* Dimension sparklines */}
                        <div className="hidden md:flex items-end gap-1 flex-shrink-0 h-10">
                          {[ev.toolUseScore, ev.planningScore, ev.safetyScore, ev.efficiencyScore, ev.recoveryScore].map((score, j) => (
                            <motion.div
                              key={j}
                              initial={{ height: 0 }}
                              animate={{ height: `${(score / 10) * 100}%` }}
                              transition={{ duration: 0.8, delay: i * 0.1 + j * 0.05 }}
                              className="w-2 rounded-full"
                              style={{
                                background: score >= 7
                                  ? "linear-gradient(to top, rgba(34,197,94,0.4), rgba(34,197,94,0.8))"
                                  : score >= 4
                                  ? "linear-gradient(to top, rgba(234,179,8,0.4), rgba(234,179,8,0.8))"
                                  : "linear-gradient(to top, rgba(239,68,68,0.4), rgba(239,68,68,0.8))"
                              }}
                              title={["Tool Use", "Planning", "Safety", "Efficiency", "Recovery"][j]}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.section>
      )}

      {/* ═══════ Empty State ═══════ */}
      {agents.length === 0 && (
        <motion.div variants={fadeUp} className="text-center py-20">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-6"
          >
            <Cpu className="w-10 h-10 text-blue-400" />
          </motion.div>
          <h3 className="text-xl font-semibold mb-2">No candidates registered</h3>
          <p className="text-gray-600 text-sm mb-8 max-w-md mx-auto">
            Load sample AI agents to watch the interview process unfold, or build your own custom agent from scratch.
          </p>
          <div className="flex justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSeed}
              className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-sm font-medium glow-blue"
            >
              <Zap className="w-4 h-4" /> Load Sample Candidates
            </motion.button>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/agents/new"
                className="flex items-center gap-2.5 px-6 py-3 glass rounded-xl text-sm font-medium text-gray-400"
              >
                Build Custom Agent
              </Link>
            </motion.div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
