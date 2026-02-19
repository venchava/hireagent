"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Wrench, Cpu, ArrowLeft, Sparkles, Check } from "lucide-react";
import Link from "next/link";
import { createAgent, getAvailableTools } from "@/lib/api";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export default function NewAgentPage() {
  const router = useRouter();
  const [tools, setTools] = useState<{ name: string; description: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [model, setModel] = useState("llama-3.1-70b-versatile");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  useEffect(() => {
    getAvailableTools()
      .then((t) => { setTools(t); setSelectedTools(t.map((x) => x.name)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleTool = (toolName: string) => {
    setSelectedTools((prev) =>
      prev.includes(toolName) ? prev.filter((t) => t !== toolName) : [...prev, toolName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;
    setSubmitting(true);
    try {
      await createAgent({ name, description, systemPrompt, model, toolNames: selectedTools });
      router.push("/");
    } catch {
      alert("Failed to create agent. Is the backend running?");
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue"
        >
          <Sparkles className="w-10 h-10 text-white" />
        </motion.div>
        <p className="text-gray-500 text-sm font-mono">Loading registration form...</p>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-2xl mx-auto">
      <motion.div variants={fadeUp}>
        <Link href="/" className="text-sm text-gray-600 hover:text-blue-300 flex items-center gap-1 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Command Center
        </Link>
      </motion.div>

      {/* ═══ Header ═══ */}
      <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl glass p-8 mb-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.06),transparent_50%)]" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-mono text-purple-400/50 uppercase tracking-[0.3em]">New Candidate</span>
          </div>
          <h1 className="text-2xl font-bold">Register an Agent</h1>
          <p className="text-gray-600 text-sm mt-1">
            Define the candidate's personality, tools, and behavior. Then put it through the interview.
          </p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <motion.div variants={fadeUp}>
          <label className="block text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Agent Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My Support Agent"
            className="w-full px-4 py-3.5 glass rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all placeholder:text-gray-700"
            required
          />
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of what this agent does"
            className="w-full px-4 py-3.5 glass rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all placeholder:text-gray-700"
          />
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">Model</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-4 py-3.5 glass rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all"
          >
            <option value="llama-3.1-70b-versatile">Llama 3.1 70B (Groq)</option>
            <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant (Groq)</option>
            <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
          </select>
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2">System Prompt *</label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={8}
            placeholder="You are a helpful assistant that..."
            className="w-full px-4 py-3.5 glass rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all font-mono resize-y placeholder:text-gray-700 leading-relaxed"
            required
          />
          <p className="text-[10px] text-gray-700 mt-1.5 font-mono">
            Defines behavior. Include tool usage, error handling, and safety instructions.
          </p>
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Wrench className="w-3 h-3" /> Available Tools
          </label>
          <div className="grid grid-cols-2 gap-3">
            {tools.map((tool) => {
              const selected = selectedTools.includes(tool.name);
              return (
                <motion.label
                  key={tool.name}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                    selected
                      ? "glass border border-blue-500/20 shadow-lg shadow-blue-500/5"
                      : "glass border border-transparent hover:border-white/[0.03]"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                    selected
                      ? "bg-gradient-to-br from-blue-500 to-purple-600"
                      : "border border-gray-700"
                  }`}>
                    {selected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleTool(tool.name)}
                    className="hidden"
                  />
                  <div>
                    <span className="text-sm font-medium font-mono">{tool.name}</span>
                    <p className="text-[10px] text-gray-600 mt-0.5">{tool.description}</p>
                  </div>
                </motion.label>
              );
            })}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="flex gap-3 pt-4 pb-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting || !name.trim() || !systemPrompt.trim()}
            className="flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 rounded-xl text-sm font-medium transition-all glow-blue"
          >
            {submitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Registering...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Register Candidate</>
            )}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => router.push("/")}
            className="px-6 py-3.5 glass rounded-xl text-sm text-gray-400 transition-all"
          >
            Cancel
          </motion.button>
        </motion.div>
      </form>
    </motion.div>
  );
}
