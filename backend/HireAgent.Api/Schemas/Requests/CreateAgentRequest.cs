using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Schemas.Requests;

public class CreateAgentRequest
{
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public AgentSourceType SourceType { get; set; } = AgentSourceType.Prompt;
    public string SystemPrompt { get; set; } = "";
    public string Model { get; set; } = "llama-3.1-70b-versatile";
    public List<string> ToolNames { get; set; } = [];
    public string? ApiEndpoint { get; set; }
}

public class StartEvaluationRequest
{
    public Guid AgentId { get; set; }
    public int ScenarioCount { get; set; } = 8;
    public string Difficulty { get; set; } = "Medium";
}
