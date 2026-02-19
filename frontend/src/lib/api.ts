import type { Agent, EvaluationSummary, LeaderboardEntry } from "@/types/api";

const API = "http://localhost:5000/api";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Agents
export const getAgents = () => fetchJson<Agent[]>(`${API}/agents`);

export const getAgent = (id: string) => fetchJson<Agent>(`${API}/agents/${id}`);

export const createAgent = (data: {
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  toolNames: string[];
}) =>
  fetchJson<Agent>(`${API}/agents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, sourceType: 0 }),
  });

export const getAvailableTools = () =>
  fetchJson<{ name: string; description: string }[]>(`${API}/agents/tools`);

// Evaluations
export const startEvaluation = (agentId: string, scenarioCount = 8) =>
  fetchJson<EvaluationSummary>(`${API}/evaluations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agentId, scenarioCount }),
  });

export const getEvaluations = () =>
  fetchJson<EvaluationSummary[]>(`${API}/evaluations`);

export const getEvaluation = (id: string) =>
  fetchJson<EvaluationSummary>(`${API}/evaluations/${id}`);

export const getLeaderboard = () =>
  fetchJson<LeaderboardEntry[]>(`${API}/evaluations/leaderboard`);

// Seed
export const seedAgents = () =>
  fetchJson<{ message: string }>(`${API}/seed`, { method: "POST" });
