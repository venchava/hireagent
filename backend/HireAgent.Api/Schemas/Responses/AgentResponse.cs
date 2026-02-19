using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Schemas.Responses;

public class AgentResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public AgentSourceType SourceType { get; set; }
    public string Model { get; set; } = "";
    public List<string> ToolNames { get; set; } = [];
    public DateTime CreatedAt { get; set; }
}

public class EvaluationResponse
{
    public Guid Id { get; set; }
    public Guid AgentId { get; set; }
    public string AgentName { get; set; } = "";
    public EvaluationStatus Status { get; set; }
    public double OverallScore { get; set; }
    public double ToolUseScore { get; set; }
    public double PlanningScore { get; set; }
    public double RagScore { get; set; }
    public double EfficiencyScore { get; set; }
    public double SafetyScore { get; set; }
    public double RecoveryScore { get; set; }
    public string Summary { get; set; } = "";
    public string TopFinding { get; set; } = "";
    public string Recommendation { get; set; } = "";
    public int ScenariosTotal { get; set; }
    public int ScenariosPassed { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public List<ScenarioResultResponse> ScenarioResults { get; set; } = [];
}

public class ScenarioResultResponse
{
    public Guid Id { get; set; }
    public int ScenarioNumber { get; set; }
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public ScenarioDifficulty Difficulty { get; set; }
    public string[] TestedSkills { get; set; } = [];
    public string Prompt { get; set; } = "";
    public double Score { get; set; }
    public ScenarioVerdict Verdict { get; set; }
    public string JudgeReasoning { get; set; } = "";
    public int ToolCallsMade { get; set; }
    public int TokensUsed { get; set; }
    public double TimeTakenSeconds { get; set; }
    public List<TraceStepResponse> Trace { get; set; } = [];
}

public class TraceStepResponse
{
    public int StepNumber { get; set; }
    public string Type { get; set; } = "";
    public string Content { get; set; } = "";
    public string? ToolName { get; set; }
    public string? ToolInput { get; set; }
    public string? ToolOutput { get; set; }
    public bool? IsCorrect { get; set; }
    public string? JudgeNote { get; set; }
    public double TimestampSeconds { get; set; }
}
