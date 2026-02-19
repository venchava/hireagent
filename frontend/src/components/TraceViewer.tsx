"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, MessageSquare, Wrench, Brain, CheckCircle, XCircle } from "lucide-react";
import type { TraceStep } from "@/types/api";

function stepIcon(type: string) {
  switch (type) {
    case "ToolCall": return <Wrench className="w-3.5 h-3.5 text-blue-400" />;
    case "ToolResult": return <CheckCircle className="w-3.5 h-3.5 text-green-400" />;
    case "Thought": return <Brain className="w-3.5 h-3.5 text-purple-400" />;
    case "Response": return <MessageSquare className="w-3.5 h-3.5 text-yellow-400" />;
    default: return <MessageSquare className="w-3.5 h-3.5 text-gray-500" />;
  }
}

function stepColor(type: string) {
  switch (type) {
    case "ToolCall": return "border-blue-500/20";
    case "ToolResult": return "border-green-500/20";
    case "Thought": return "border-purple-500/20";
    case "Response": return "border-yellow-500/20";
    default: return "border-gray-500/20";
  }
}

function StepRow({ step }: { step: TraceStep }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`border-l-2 ${stepColor(step.type)} pl-4 ml-2`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full text-left py-2 hover:bg-blue-500/[0.02] rounded-lg px-2 -ml-2 transition-colors group"
      >
        {open
          ? <ChevronDown className="w-3 h-3 text-gray-600" />
          : <ChevronRight className="w-3 h-3 text-gray-600" />
        }
        {stepIcon(step.type)}
        <span className="text-xs font-mono font-medium text-gray-300">{step.type}</span>
        {step.toolName && (
          <span className="text-xs text-blue-400/50 font-mono bg-blue-500/5 px-1.5 py-0.5 rounded">{step.toolName}</span>
        )}
        <div className="flex items-center gap-2 ml-auto">
          {step.isCorrect !== null && (
            step.isCorrect
              ? <CheckCircle className="w-3 h-3 text-green-500/70" />
              : <XCircle className="w-3 h-3 text-red-500/70" />
          )}
          <span className="text-[10px] text-gray-700 font-mono">{step.timestampSeconds.toFixed(1)}s</span>
        </div>
      </button>

      {open && (
        <div className="ml-5 mb-3 space-y-2">
          {step.content && (
            <div className="bg-[#080810] rounded-lg p-3 text-xs font-mono text-gray-400 whitespace-pre-wrap max-h-48 overflow-y-auto border border-white/[0.02]">
              {step.content}
            </div>
          )}
          {step.toolInput && (
            <div>
              <span className="text-[10px] text-gray-600 font-mono uppercase tracking-wide">Input</span>
              <div className="bg-[#080810] rounded-lg p-3 text-xs font-mono text-blue-300/70 whitespace-pre-wrap max-h-32 overflow-y-auto border border-blue-500/5 mt-1">
                {step.toolInput}
              </div>
            </div>
          )}
          {step.toolOutput && (
            <div>
              <span className="text-[10px] text-gray-600 font-mono uppercase tracking-wide">Output</span>
              <div className="bg-[#080810] rounded-lg p-3 text-xs font-mono text-green-300/70 whitespace-pre-wrap max-h-32 overflow-y-auto border border-green-500/5 mt-1">
                {step.toolOutput}
              </div>
            </div>
          )}
          {step.judgeNote && (
            <div className="text-xs text-yellow-400/60 italic font-mono">
              Judge: {step.judgeNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TraceViewer({ trace }: { trace: TraceStep[] }) {
  if (!trace || trace.length === 0) {
    return <p className="text-gray-600 text-xs font-mono">No trace data available.</p>;
  }

  return (
    <div className="space-y-0.5">
      {trace
        .sort((a, b) => a.stepNumber - b.stepNumber)
        .map((step) => (
          <StepRow key={step.stepNumber} step={step} />
        ))}
    </div>
  );
}
