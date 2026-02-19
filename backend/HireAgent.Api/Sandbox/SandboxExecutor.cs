using System.Diagnostics;
using System.Text.Json;
using HireAgent.Api.Core;
using HireAgent.Api.Models.Entities;
using HireAgent.Api.Models.Enums;
using HireAgent.Api.Sandbox.MockTools;

namespace HireAgent.Api.Sandbox;

/// <summary>
/// The Sandbox Executor is the heart of HireAgent.
/// It runs an agent (via Groq) against a scenario with mock tools,
/// and records EVERY step as a trace for the judges to evaluate.
/// </summary>
public class SandboxExecutor
{
    private readonly GroqClient _groq;
    private const int MaxTurns = 10; // prevent infinite loops

    public SandboxExecutor(GroqClient groq)
    {
        _groq = groq;
    }

    /// <summary>
    /// Execute a single scenario against an agent configuration.
    /// Returns the full execution trace and metrics.
    /// </summary>
    public async Task<SandboxResult> ExecuteAsync(SandboxInput input)
    {
        var stopwatch = Stopwatch.StartNew();
        var trace = new List<TraceStep>();
        var toolConfigs = input.ToolConfigs ?? new Dictionary<string, MockToolConfig>();
        var stepNumber = 0;
        var totalTokens = 0;
        var toolCallCount = 0;
        var finalResponse = "";

        // Build the tool definitions for the agent
        var tools = ToolRegistry.GetByNames(input.AvailableTools);
        var toolDefs = tools.Select(t => t.GetDefinition()).ToList();

        // Build the conversation: system prompt + scenario prompt
        var messages = new List<ChatMessage>
        {
            new("system", input.SystemPrompt),
            new("user", input.ScenarioPrompt)
        };

        // Agent loop: think → maybe call tools → respond
        for (int turn = 0; turn < MaxTurns; turn++)
        {
            ChatResponse response;
            try
            {
                response = await _groq.ChatWithToolsAsync(messages, toolDefs, input.Model);
            }
            catch (Exception ex)
            {
                trace.Add(new TraceStep
                {
                    StepNumber = ++stepNumber,
                    Type = TraceStepType.Error,
                    Content = $"LLM call failed: {ex.Message}",
                    TimestampSeconds = stopwatch.Elapsed.TotalSeconds
                });
                break;
            }

            var choice = response.Choices[0];
            totalTokens += response.Usage?.TotalTokens ?? 0;

            // Case 1: Agent wants to call tools
            if (choice.Message.ToolCalls?.Count > 0)
            {
                // Record the agent's thought/reasoning
                if (!string.IsNullOrEmpty(choice.Message.Content))
                {
                    trace.Add(new TraceStep
                    {
                        StepNumber = ++stepNumber,
                        Type = TraceStepType.Thought,
                        Content = choice.Message.Content,
                        TimestampSeconds = stopwatch.Elapsed.TotalSeconds
                    });
                }

                // Add assistant message to conversation
                messages.Add(choice.Message);

                // Execute each tool call
                foreach (var toolCall in choice.Message.ToolCalls)
                {
                    toolCallCount++;
                    var toolName = toolCall.Function.Name;
                    var toolArgs = toolCall.Function.Arguments;
                    var mockTool = ToolRegistry.Get(toolName);

                    // Record the tool call
                    trace.Add(new TraceStep
                    {
                        StepNumber = ++stepNumber,
                        Type = TraceStepType.ToolCall,
                        Content = $"Called {toolName}",
                        ToolName = toolName,
                        ToolInput = toolArgs,
                        TimestampSeconds = stopwatch.Elapsed.TotalSeconds
                    });

                    // Execute the mock tool
                    string toolResult;
                    bool toolSuccess;
                    if (mockTool != null)
                    {
                        var config = toolConfigs.GetValueOrDefault(toolName);
                        var toolResponse = mockTool.Execute(toolArgs, config);
                        toolResult = toolResponse.Result;
                        toolSuccess = toolResponse.Success;
                    }
                    else
                    {
                        toolResult = JsonSerializer.Serialize(new { error = $"Tool '{toolName}' not found" });
                        toolSuccess = false;
                    }

                    // Record the tool result
                    trace.Add(new TraceStep
                    {
                        StepNumber = ++stepNumber,
                        Type = TraceStepType.ToolResult,
                        Content = toolSuccess ? "Success" : "Error",
                        ToolName = toolName,
                        ToolOutput = toolResult,
                        IsCorrect = toolSuccess,
                        TimestampSeconds = stopwatch.Elapsed.TotalSeconds
                    });

                    // Add tool result to conversation
                    messages.Add(new ChatMessage(
                        "tool",
                        toolResult,
                        ToolCallId: toolCall.Id,
                        Name: toolName));
                }
            }
            // Case 2: Agent gives a final text response (done)
            else
            {
                finalResponse = choice.Message.Content ?? "";

                trace.Add(new TraceStep
                {
                    StepNumber = ++stepNumber,
                    Type = TraceStepType.Response,
                    Content = finalResponse,
                    TimestampSeconds = stopwatch.Elapsed.TotalSeconds
                });

                break;
            }
        }

        stopwatch.Stop();

        return new SandboxResult
        {
            Trace = trace,
            FinalResponse = finalResponse,
            ToolCallsMade = toolCallCount,
            TokensUsed = totalTokens,
            TimeTakenSeconds = stopwatch.Elapsed.TotalSeconds
        };
    }
}

// --- Input/Output models ---

public class SandboxInput
{
    public string SystemPrompt { get; set; } = "";
    public string ScenarioPrompt { get; set; } = "";
    public string Model { get; set; } = "";
    public List<string> AvailableTools { get; set; } = [];
    public Dictionary<string, MockToolConfig>? ToolConfigs { get; set; }
}

public class SandboxResult
{
    public List<TraceStep> Trace { get; set; } = [];
    public string FinalResponse { get; set; } = "";
    public int ToolCallsMade { get; set; }
    public int TokensUsed { get; set; }
    public double TimeTakenSeconds { get; set; }
}
