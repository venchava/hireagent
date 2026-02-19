using HireAgent.Api.Models.Enums;

namespace HireAgent.Api.Models.Entities;

public class Agent
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public AgentSourceType SourceType { get; set; }
    public string SystemPrompt { get; set; } = "";
    public string Model { get; set; } = "";
    public List<string> ToolNames { get; set; } = [];
    public string? ApiEndpoint { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
