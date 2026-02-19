using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Models.Entities;

public class TraceStep
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ScenarioResultId { get; set; }
    public int StepNumber { get; set; }
    public TraceStepType Type { get; set; }
    public string Content { get; set; } = "";
    public string? ToolName { get; set; }
    public string? ToolInput { get; set; }
    public string? ToolOutput { get; set; }
    public bool? IsCorrect { get; set; }
    public string? JudgeNote { get; set; }
    public double TimestampSeconds { get; set; }
}
