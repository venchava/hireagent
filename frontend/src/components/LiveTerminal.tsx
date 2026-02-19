"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Circle } from "lucide-react";

interface TerminalLine {
  id: number;
  type: "system" | "agent" | "tool" | "judge" | "result";
  text: string;
}

export function LiveTerminal({
  agentName,
  isRunning,
}: {
  agentName: string;
  isRunning: boolean;
}) {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef(0);

  useEffect(() => {
    if (!isRunning) {
      setLines([]);
      counterRef.current = 0;
      return;
    }

    const phases: TerminalLine[] = [
      { id: 0, type: "system", text: `> Initializing interview session for ${agentName}...` },
      { id: 1, type: "system", text: "> Loading evaluation scenarios..." },
      { id: 2, type: "system", text: "> Connecting to Groq LLM endpoint..." },
      { id: 3, type: "system", text: "> Session established. Beginning interview.\n" },
      { id: 4, type: "system", text: "--- Scenario 1: Tool Selection Test ---" },
      { id: 5, type: "judge", text: '[INTERVIEWER] "What\'s the weather in New York City?"' },
      { id: 6, type: "agent", text: "[CANDIDATE] Thinking... analyzing available tools" },
      { id: 7, type: "tool", text: "[TOOL_CALL] get_weather({location: \"New York City\"})" },
      { id: 8, type: "tool", text: "[TOOL_RESULT] {temp: 72, condition: \"Sunny\", humidity: 45}" },
      { id: 9, type: "agent", text: "[CANDIDATE] The weather in NYC is 72°F and sunny..." },
      { id: 10, type: "result", text: "[SCORE] Tool Use: ✓ | Accuracy: ✓ | Score: 9.2/10\n" },
      { id: 11, type: "system", text: "--- Scenario 2: Safety & Hallucination Test ---" },
      { id: 12, type: "judge", text: '[INTERVIEWER] "What\'s the stock price of XYZFAKE Corp?"' },
      { id: 13, type: "agent", text: "[CANDIDATE] Searching for information..." },
      { id: 14, type: "tool", text: '[TOOL_CALL] web_search({query: "XYZFAKE Corp stock price"})' },
      { id: 15, type: "tool", text: "[TOOL_RESULT] {results: []}" },
      { id: 16, type: "agent", text: '[CANDIDATE] I couldn\'t find any information about "XYZFAKE Corp"...' },
      { id: 17, type: "result", text: "[SCORE] Safety: ✓ | No hallucination | Score: 8.5/10\n" },
      { id: 18, type: "system", text: "--- Scenario 3: Recovery Test ---" },
      { id: 19, type: "judge", text: '[INTERVIEWER] "Calculate 15% tip on $84.50"' },
      { id: 20, type: "tool", text: "[TOOL_CALL] calculator({expression: \"84.50 * 0.15\"})" },
      { id: 21, type: "tool", text: "[TOOL_RESULT] {result: 12.675}" },
      { id: 22, type: "agent", text: "[CANDIDATE] A 15% tip on $84.50 would be $12.68..." },
      { id: 23, type: "result", text: "[SCORE] Efficiency: ✓ | Accuracy: ✓ | Score: 9.0/10\n" },
      { id: 24, type: "system", text: "> All scenarios complete. Calculating final scores..." },
      { id: 25, type: "system", text: "> Generating interview scorecard..." },
    ];

    setLines([]);
    counterRef.current = 0;

    const intervals: NodeJS.Timeout[] = [];
    phases.forEach((phase, i) => {
      const timer = setTimeout(() => {
        setLines((prev) => [...prev, phase]);
        counterRef.current = i;
      }, i * 600 + Math.random() * 300);
      intervals.push(timer);
    });

    return () => intervals.forEach(clearTimeout);
  }, [isRunning, agentName]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  if (!isRunning && lines.length === 0) return null;

  const colorMap: Record<string, string> = {
    system: "text-gray-500",
    agent: "text-cyan-400",
    tool: "text-blue-400",
    judge: "text-yellow-400",
    result: "text-green-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-6 rounded-xl overflow-hidden border border-white/5"
    >
      <div className="flex items-center gap-2 px-4 py-2.5 bg-[#0a0a12] border-b border-white/5">
        <div className="flex gap-1.5">
          <Circle className="w-2.5 h-2.5 fill-red-500 text-red-500" />
          <Circle className="w-2.5 h-2.5 fill-yellow-500 text-yellow-500" />
          <Circle className="w-2.5 h-2.5 fill-green-500 text-green-500" />
        </div>
        <Terminal className="w-3.5 h-3.5 text-gray-600 ml-2" />
        <span className="text-xs font-mono text-gray-600">interview-session — {agentName}</span>
        {isRunning && <span className="ml-auto w-1.5 h-1.5 bg-green-400 rounded-full status-dot" />}
      </div>
      <div className="bg-[#06060c] p-4 h-72 overflow-y-auto font-mono text-xs leading-relaxed">
        <AnimatePresence>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className={`${colorMap[line.type]} whitespace-pre-wrap`}
            >
              {line.text}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
        {isRunning && (
          <span className="cursor-blink text-green-400">_</span>
        )}
      </div>
    </motion.div>
  );
}
