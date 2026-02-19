using HireAgent.Api.Core;

namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Every mock tool implements this interface.
/// The sandbox gives these tools to the agent being tested.
/// We control the responses, so we KNOW the right answer.
/// </summary>
public interface IMockTool
{
    string Name { get; }
    string Description { get; }
    ToolDefinition GetDefinition();
    MockToolResponse Execute(string argumentsJson, MockToolConfig? config = null);
}

/// <summary>
/// The response from a mock tool. Includes the expected answer
/// so the deterministic scorer can verify correctness.
/// </summary>
public class MockToolResponse
{
    public bool Success { get; set; }
    public string Result { get; set; } = "";
    public string ExpectedInAgentResponse { get; set; } = "";
}

/// <summary>
/// Config to control tool behavior (e.g., force errors for recovery testing).
/// </summary>
public class MockToolConfig
{
    public bool ShouldFail { get; set; }
    public int FailCount { get; set; }
    public string ErrorMessage { get; set; } = "Internal Server Error";

    // Track how many times this tool has been called (for retry testing)
    internal int CallCount { get; set; }
}
