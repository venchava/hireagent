namespace HireAgent.Api.Models.Enums;

public enum AgentSourceType
{
    Prompt,      // System prompt + LLM + tool selection
    ApiEndpoint, // External API
    CodeUpload   // Python/code file upload
}

public enum EvaluationStatus
{
    Pending,
    Running,
    Completed,
    Failed
}

public enum ScenarioDifficulty
{
    Easy,
    Medium,
    Hard
}

public enum TraceStepType
{
    Thought,
    ToolCall,
    ToolResult,
    Response,
    Error
}

public enum ScenarioVerdict
{
    Pass,
    Fail
}
