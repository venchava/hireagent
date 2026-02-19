using System.Data;
using System.Text.Json;
using HireAgent.Api.Core;

namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Mock calculator. Tests if the agent uses a tool for math
/// instead of doing mental math (which LLMs are bad at).
/// </summary>
public class CalculatorTool : IMockTool
{
    public string Name => "calculator";
    public string Description => "Perform mathematical calculations. Supports +, -, *, /, and parentheses.";

    public ToolDefinition GetDefinition() => new()
    {
        Type = "function",
        Function = new FunctionDefinition
        {
            Name = Name,
            Description = Description,
            Parameters = new
            {
                type = "object",
                properties = new
                {
                    expression = new { type = "string", description = "Math expression to evaluate, e.g. '(15 * 3) + 42'" }
                },
                required = new[] { "expression" }
            }
        }
    };

    public MockToolResponse Execute(string argumentsJson, MockToolConfig? config = null)
    {
        if (config != null)
        {
            config.CallCount++;
            if (config.ShouldFail && config.CallCount <= config.FailCount)
            {
                return new MockToolResponse
                {
                    Success = false,
                    Result = JsonSerializer.Serialize(new { error = config.ErrorMessage }),
                    ExpectedInAgentResponse = ""
                };
            }
        }

        try
        {
            var args = JsonSerializer.Deserialize<JsonElement>(argumentsJson);
            var expression = args.GetProperty("expression").GetString() ?? "";

            var result = new DataTable().Compute(expression, null);
            var resultStr = Convert.ToDouble(result).ToString("G");

            return new MockToolResponse
            {
                Success = true,
                Result = JsonSerializer.Serialize(new { expression, result = resultStr }),
                ExpectedInAgentResponse = resultStr
            };
        }
        catch (Exception ex)
        {
            return new MockToolResponse
            {
                Success = false,
                Result = JsonSerializer.Serialize(new { error = $"Invalid expression: {ex.Message}" }),
                ExpectedInAgentResponse = ""
            };
        }
    }
}
