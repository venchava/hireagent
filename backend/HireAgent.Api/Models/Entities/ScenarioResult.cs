using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Models.Entities;

public class ScenarioResult
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EvaluationId { get; set; }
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
    public List<TraceStep> Trace { get; set; } = [];

    // Navigation
    public Evaluation Evaluation { get; set; } = null!;
}
