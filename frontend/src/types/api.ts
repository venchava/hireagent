export interface Agent {
  id: string;
  name: string;
  description: string;
  sourceType: number;
  model: string;
  toolNames: string[];
  createdAt: string;
}

export interface EvaluationSummary {
  id: string;
  agentId: string;
  agentName: string;
  status: number;
  overallScore: number;
  toolUseScore: number;
  planningScore: number;
  ragScore: number;
  efficiencyScore: number;
  safetyScore: number;
  recoveryScore: number;
  summary: string;
  topFinding: string;
  recommendation: string;
  scenariosTotal: number;
  scenariosPassed: number;
  startedAt: string;
  completedAt: string | null;
  scenarioResults: ScenarioResult[];
}

export interface ScenarioResult {
  id: string;
  scenarioNumber: number;
  title: string;
  description: string;
  difficulty: number;
  testedSkills: string[];
  prompt: string;
  score: number;
  verdict: number;
  judgeReasoning: string;
  toolCallsMade: number;
  tokensUsed: number;
  timeTakenSeconds: number;
  trace: TraceStep[];
}

export interface TraceStep {
  stepNumber: number;
  type: string;
  content: string;
  toolName: string | null;
  toolInput: string | null;
  toolOutput: string | null;
  isCorrect: boolean | null;
  judgeNote: string | null;
  timestampSeconds: number;
}

export interface LeaderboardEntry {
  agentId: string;
  agentName: string;
  overallScore: number;
  toolUseScore: number;
  planningScore: number;
  safetyScore: number;
  efficiencyScore: number;
  recoveryScore: number;
  scenariosPassed: number;
  scenariosTotal: number;
  evaluatedAt: string;
}
