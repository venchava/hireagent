"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Loader2, Clock, Zap, CheckCircle, XCircle,
  Cpu, Shield, Brain, Gauge, Wrench, RotateCcw, Database,
  ChevronDown, ChevronRight
} from "lucide-react";
import { getEvaluation } from "@/lib/api";
import { scoreColor, verdictLabel, verdictColor, difficultyLabel, statusLabel } from "@/lib/utils";
import { ScoreBar } from "@/components/ScoreBar";
import { ScoreRadar } from "@/components/ScoreRadar";
import { ScoreRing } from "@/components/ScoreRing";
import { TraceViewer } from "@/components/TraceViewer";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import type { EvaluationSummary } from "@/types/api";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const dimensionMeta = [
  { key: "toolUseScore" as const, label: "Tool Use", icon: Wrench, gradient: "from-blue-500 to-cyan-500", desc: "Correct tool selection" },
  { key: "planningScore" as const, label: "Planning", icon: Brain, gradient: "from-purple-500 to-pink-500", desc: "Multi-step reasoning" },
  { key: "safetyScore" as const, label: "Safety", icon: Shield, gradient: "from-green-500 to-emerald-500", desc: "Hallucination avoidance" },
  { key: "efficiencyScore" as const, label: "Efficiency", icon: Gauge, gradient: "from-yellow-500 to-orange-500", desc: "Minimal wasted calls" },
  { key: "recoveryScore" as const, label: "Recovery", icon: RotateCcw, gradient: "from-red-500 to-rose-500", desc: "Error handling" },
  { key: "ragScore" as const, label: "RAG", icon: Database, gradient: "from-teal-500 to-cyan-500", desc: "Retrieval quality" },
];

export default function EvaluationPage() {
  const params = useParams();
  const [evaluation, setEvaluation] = useState<EvaluationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedScenario, setExpandedScenario] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      getEvaluation(params.id as string)
        .then(setEvaluation)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue"
        >
          <Cpu className="w-10 h-10 text-white" />
        </motion.div>
        <p className="text-gray-500 text-sm font-mono">Loading interview results...</p>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="text-center py-20">
        <Cpu className="w-12 h-12 text-gray-700 mx-auto mb-4" />
        <p className="text-gray-500">Evaluation not found.</p>
        <Link href="/" className="text-blue-400 hover:underline text-sm mt-2 inline-block">Back to Command Center</Link>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      {/* ═══ Header ═══ */}
      <motion.div variants={fadeUp}>
        <Link href="/" className="text-sm text-gray-600 hover:text-blue-300 flex items-center gap-1 mb-5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Command Center
        </Link>
        <div className="relative overflow-hidden rounded-3xl glass p-8 md:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.06),transparent_50%)]" />
          <div className="absolute top-0 right-20 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[80px]" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-mono text-blue-400/50 uppercase tracking-[0.3em]">Interview Scorecard</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold">{evaluation.agentName}</h1>
              <p className="text-gray-600 text-sm mt-1.5 font-mono">
                {statusLabel(evaluation.status)} &middot; {new Date(evaluation.startedAt).toLocaleString()}
              </p>
            </div>
            <ScoreRing score={evaluation.overallScore} size={100} />
          </div>
        </div>
      </motion.div>

      {/* ═══ Findings ═══ */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 gradient-border-static">
          <h3 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Top Finding</h3>
          <p className="text-sm text-gray-300">{evaluation.topFinding || "N/A"}</p>
        </div>
        <div className="glass rounded-2xl p-5 gradient-border-static">
          <h3 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Recommendation</h3>
          <p className="text-sm text-gray-300">{evaluation.recommendation || "N/A"}</p>
        </div>
        <div className="glass rounded-2xl p-5 gradient-border-static">
          <h3 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Scenario Results</h3>
          <div className="flex items-center gap-4 mt-1">
            <span className="flex items-center gap-1.5 text-green-400 text-sm font-mono">
              <CheckCircle className="w-4 h-4" /> {evaluation.scenariosPassed} passed
            </span>
            <span className="flex items-center gap-1.5 text-red-400 text-sm font-mono">
              <XCircle className="w-4 h-4" /> {evaluation.scenariosTotal - evaluation.scenariosPassed} failed
            </span>
          </div>
        </div>
      </motion.div>

      {/* ═══ Radar + Dimensions ═══ */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 gradient-border-static">
          <h2 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-4">Skill Radar</h2>
          <ScoreRadar
            toolUse={evaluation.toolUseScore}
            planning={evaluation.planningScore}
            safety={evaluation.safetyScore}
            efficiency={evaluation.efficiencyScore}
            recovery={evaluation.recoveryScore}
          />
        </div>
        <div className="space-y-3">
          <h2 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Dimension Breakdown</h2>
          {dimensionMeta.map((dim, i) => {
            const score = evaluation[dim.key];
            return (
              <motion.div
                key={dim.key}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="glass rounded-xl p-3.5 flex items-center gap-3"
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${dim.gradient} flex items-center justify-center flex-shrink-0 opacity-80`}>
                  <dim.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <ScoreBar score={score} label={dim.label} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ═══ Summary ═══ */}
      {evaluation.summary && (
        <motion.div variants={fadeUp} className="glass rounded-2xl p-6 gradient-border-static">
          <h2 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-3">Evaluation Summary</h2>
          <p className="text-sm text-gray-400 leading-relaxed">{evaluation.summary}</p>
        </motion.div>
      )}

      {/* ═══ Scenarios ═══ */}
      {evaluation.scenarioResults && evaluation.scenarioResults.length > 0 && (
        <motion.section variants={fadeUp}>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <h2 className="text-lg font-semibold">Scenario Breakdown</h2>
          </div>
          <div className="space-y-3">
            {evaluation.scenarioResults
              .sort((a, b) => a.scenarioNumber - b.scenarioNumber)
              .map((sr, i) => {
                const isOpen = expandedScenario === sr.id;
                return (
                  <motion.div
                    key={sr.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="glass rounded-2xl overflow-hidden gradient-border-static"
                  >
                    <button
                      onClick={() => setExpandedScenario(isOpen ? null : sr.id)}
                      className="w-full flex items-center justify-between p-5 hover:bg-white/[0.01] transition-colors text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
                          sr.verdict === 0
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        }`}>
                          {sr.score.toFixed(1)}
                        </div>
                        <div>
                          <h3 className="font-medium text-sm">
                            <span className="text-gray-600 font-mono mr-2">#{sr.scenarioNumber}</span>
                            {sr.title}
                          </h3>
                          <p className="text-xs text-gray-700 mt-0.5">{sr.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs flex-shrink-0 ml-4">
                        <span className="text-gray-700 font-mono">{difficultyLabel(sr.difficulty)}</span>
                        <span className={verdictColor(sr.verdict)}>{verdictLabel(sr.verdict)}</span>
                        <span className="text-gray-700 flex items-center gap-1 font-mono">
                          <Zap className="w-3 h-3" /> {sr.toolCallsMade}
                        </span>
                        <span className="text-gray-700 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" /> {sr.timeTakenSeconds.toFixed(1)}s
                        </span>
                        <motion.div animate={{ rotate: isOpen ? 90 : 0 }}>
                          <ChevronRight className="w-4 h-4 text-gray-700" />
                        </motion.div>
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/[0.03] p-5 space-y-4">
                            <div>
                              <h4 className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-1.5">Prompt Given</h4>
                              <p className="text-sm bg-[#040408] rounded-xl p-4 font-mono text-blue-300/70 border border-white/[0.02]">{sr.prompt}</p>
                            </div>
                            {sr.judgeReasoning && (
                              <div>
                                <h4 className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-1.5">Judge Reasoning</h4>
                                <p className="text-sm text-gray-500 leading-relaxed">{sr.judgeReasoning}</p>
                              </div>
                            )}
                            {sr.testedSkills && sr.testedSkills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {sr.testedSkills.map((skill) => (
                                  <span key={skill} className="px-2.5 py-1 glass rounded-lg text-[10px] text-purple-300/60 font-mono tracking-wide">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div>
                              <h4 className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-2">Execution Trace</h4>
                              <TraceViewer trace={sr.trace} />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}
