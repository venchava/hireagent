using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Models.Entities;

public class Evaluation
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AgentId { get; set; }
    public EvaluationStatus Status { get; set; } = EvaluationStatus.Pending;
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
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }

    // Navigation
    public Agent Agent { get; set; } = null!;
    public List<ScenarioResult> ScenarioResults { get; set; } = [];
}
