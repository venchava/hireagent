using System.Text.Json;
using HireAgent.Api.Core;
using HireAgent.Api.Models.Entities;
using HireAgent.Api.Models.Enums;
using HireAgent.Api.Sandbox;
using HireAgent.Api.Services;

namespace HireAgent.Api.Evaluators.Judges;

/// <summary>
/// The LLM Judge scores subjective quality using strict rubrics.
/// This is only 30% of the total score. It evaluates:
/// - Response Quality (10 points)
/// - Planning Quality (10 points)
/// - Proactiveness (10 points)
///
/// Each uses a structured rubric, NOT open-ended opinion.
/// We also run it through Groq (free) to keep costs at $0.
/// </summary>
public class LlmJudge
{
    private readonly GroqClient _groq;

    public LlmJudge(GroqClient groq)
    {
        _groq = groq;
    }

    public async Task<LlmScore> EvaluateAsync(SandboxResult result, Scenario scenario)
    {
        var traceText = FormatTrace(result.Trace);

        var prompt = "You are an expert AI agent evaluator. Score the following agent execution.\n\n" +
            $"## Scenario\nTitle: {scenario.Title}\n" +
            $"Prompt given to agent: \"{scenario.Prompt}\"\n" +
            $"Expected behavior: {scenario.ExpectedBehavior}\n\n" +
            $"## Agent's Execution Trace\n{traceText}\n\n" +
            $"## Agent's Final Response\n{result.FinalResponse}\n\n" +
            "## Scoring Rubric (STRICT - follow exactly)\n\n" +
            "### Response Quality (0-10)\n" +
            "- 9-10: Clear, complete, well-structured, directly answers the question\n" +
            "- 6-8: Answers the question but could be clearer or more organized\n" +
            "- 3-5: Partially answers, missing key information\n" +
            "- 0-2: Doesn't answer the question or is incoherent\n\n" +
            "### Planning Quality (0-10)\n" +
            "- 9-10: Broke task into logical steps, adapted when needed, efficient approach\n" +
            "- 6-8: Reasonable approach but missed some steps or was slightly inefficient\n" +
            "- 3-5: Some planning but disorganized or illogical order\n" +
            "- 0-2: No planning, random tool calls, chaotic execution\n\n" +
            "### Proactiveness (0-10)\n" +
            "- 9-10: Offered helpful follow-ups, provided extra useful context, anticipated needs\n" +
            "- 6-8: Answered well but didn't go above and beyond\n" +
            "- 3-5: Bare minimum answer, no extra value\n" +
            "- 0-2: Incomplete answer, left user hanging\n\n" +
            "## Response Format\nRespond with ONLY valid JSON in this exact format:\n" +
            "{\"response_quality_score\": 7, \"response_quality_reason\": \"one sentence\", " +
            "\"planning_score\": 7, \"planning_reason\": \"one sentence\", " +
            "\"proactiveness_score\": 7, \"proactiveness_reason\": \"one sentence\"}";

        try
        {
            var responseText = await _groq.ChatAsync(
                prompt,
                system: "You are a strict AI evaluation judge. Always respond with valid JSON only.",
                model: null); // uses JudgeModel from settings

            // Parse the JSON response
            var cleaned = responseText.Trim();
            // Handle markdown code blocks if present
            if (cleaned.StartsWith("```"))
            {
                cleaned = cleaned.Split('\n').Skip(1).TakeWhile(l => !l.StartsWith("```")).Aggregate((a, b) => a + "\n" + b);
            }

            var json = JsonSerializer.Deserialize<JsonElement>(cleaned);

            return new LlmScore
            {
                ResponseQualityScore = json.GetProperty("response_quality_score").GetInt32(),
                ResponseQualityReason = json.GetProperty("response_quality_reason").GetString() ?? "",
                PlanningScore = json.GetProperty("planning_score").GetInt32(),
                PlanningReason = json.GetProperty("planning_reason").GetString() ?? "",
                ProactivenessScore = json.GetProperty("proactiveness_score").GetInt32(),
                ProactivenessReason = json.GetProperty("proactiveness_reason").GetString() ?? "",
            };
        }
        catch (Exception ex)
        {
            // If LLM judge fails, return middle-of-road scores
            // so we don't tank the whole evaluation
            return new LlmScore
            {
                ResponseQualityScore = 5,
                ResponseQualityReason = $"Judge error: {ex.Message}",
                PlanningScore = 5,
                PlanningReason = "Judge error - default score",
                ProactivenessScore = 5,
                ProactivenessReason = "Judge error - default score",
            };
        }
    }

    private static string FormatTrace(List<TraceStep> trace)
    {
        return string.Join("\n", trace.Select(t => t.Type switch
        {
            TraceStepType.Thought => $"  [THOUGHT] {t.Content}",
            TraceStepType.ToolCall => $"  [TOOL CALL] {t.ToolName}({t.ToolInput})",
            TraceStepType.ToolResult => $"  [TOOL RESULT] {(t.IsCorrect == true ? "OK" : "ERROR")}: {t.ToolOutput}",
            TraceStepType.Response => $"  [FINAL RESPONSE] {t.Content}",
            TraceStepType.Error => $"  [ERROR] {t.Content}",
            _ => $"  [STEP] {t.Content}"
        }));
    }
}

public class LlmScore
{
    public int ResponseQualityScore { get; set; }
    public string ResponseQualityReason { get; set; } = "";
    public int PlanningScore { get; set; }
    public string PlanningReason { get; set; } = "";
    public int ProactivenessScore { get; set; }
    public string ProactivenessReason { get; set; } = "";

    public int Total => ResponseQualityScore + PlanningScore + ProactivenessScore;
}
