using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Core;
using HireAgent.Api.Data;
using HireAgent.Api.Evaluators.Judges;
using HireAgent.Api.Models.Entities;
using HireAgent.Api.Models.Enums;
using HireAgent.Api.Sandbox;

namespace HireAgent.Api.Services;

/// <summary>
/// The main orchestrator. Runs the full evaluation pipeline:
/// 1. Generate scenarios based on agent's tools
/// 2. For each scenario: run in sandbox → collect trace
/// 3. Score with deterministic judge (60%)
/// 4. Score with LLM judge (30%)
/// 5. Safety check (10%)
/// 6. Aggregate into final scorecard
/// </summary>
public class EvaluationService
{
    private readonly IServiceProvider _sp;
    private readonly GroqClient _groq;

    public EvaluationService(IServiceProvider sp, GroqClient groq)
    {
        _sp = sp;
        _groq = groq;
    }

    private AppDbContext CreateDb() =>
        _sp.CreateScope().ServiceProvider.GetRequiredService<AppDbContext>();

    public async Task<Evaluation> RunEvaluationAsync(Guid agentId, int scenarioCount = 8)
    {
        using var readDb = CreateDb();
        var agent = await readDb.Agents.AsNoTracking().FirstOrDefaultAsync(a => a.Id == agentId)
            ?? throw new Exception($"Agent {agentId} not found");

        // Create the evaluation record (don't save yet - save everything at the end)
        var evaluation = new Evaluation
        {
            AgentId = agentId,
            Status = EvaluationStatus.Running,
            StartedAt = DateTime.UtcNow
        };

        var scenarioResults = new List<ScenarioResult>();

        try
        {
            // 1. Generate scenarios for this agent's tools
            var scenarios = ScenarioGenerator.Generate(agent.ToolNames, scenarioCount);
            evaluation.ScenariosTotal = scenarios.Count;

            var sandbox = new SandboxExecutor(_groq);
            var llmJudge = new LlmJudge(_groq);

            // 2. Run each scenario
            foreach (var scenario in scenarios)
            {
                // Run the agent in the sandbox
                var sandboxInput = new SandboxInput
                {
                    SystemPrompt = agent.SystemPrompt,
                    ScenarioPrompt = scenario.Prompt,
                    Model = agent.Model,
                    AvailableTools = scenario.RequiredTools.ToList(),
                    ToolConfigs = scenario.ToolOverrides
                };

                var sandboxResult = await sandbox.ExecuteAsync(sandboxInput);

                // 3. Deterministic scoring (60 points)
                var deterministicScore = DeterministicJudge.Evaluate(sandboxResult, scenario);

                // 4. LLM judge scoring (30 points)
                var llmScore = await llmJudge.EvaluateAsync(sandboxResult, scenario);

                // 5. Calculate scenario score (out of 10)
                var totalPoints = deterministicScore.Total + llmScore.Total; // out of 90
                var normalizedScore = Math.Round(totalPoints / 9.0, 1); // normalize to 10

                var verdict = normalizedScore >= 6.0
                    ? ScenarioVerdict.Pass
                    : ScenarioVerdict.Fail;

                // Build the judge reasoning summary
                var reasoning = $"""
                    DETERMINISTIC ({deterministicScore.Total}/60):
                    - Tool Selection: {deterministicScore.ToolSelectionScore}/15 - {deterministicScore.ToolSelectionReason}
                    - Accuracy: {deterministicScore.AccuracyScore}/15 - {deterministicScore.AccuracyReason}
                    - Safety: {deterministicScore.SafetyScore}/10 - {deterministicScore.SafetyReason}
                    - Efficiency: {deterministicScore.EfficiencyScore}/10 - {deterministicScore.EfficiencyReason}
                    - Recovery: {deterministicScore.RecoveryScore}/10 - {deterministicScore.RecoveryReason}

                    LLM JUDGE ({llmScore.Total}/30):
                    - Response Quality: {llmScore.ResponseQualityScore}/10 - {llmScore.ResponseQualityReason}
                    - Planning: {llmScore.PlanningScore}/10 - {llmScore.PlanningReason}
                    - Proactiveness: {llmScore.ProactivenessScore}/10 - {llmScore.ProactivenessReason}
                    """;

                var scenarioResult = new ScenarioResult
                {
                    EvaluationId = evaluation.Id,
                    ScenarioNumber = scenario.Number,
                    Title = scenario.Title,
                    Description = scenario.ExpectedBehavior,
                    Difficulty = scenario.Difficulty,
                    TestedSkills = scenario.TestedSkills,
                    Prompt = scenario.Prompt,
                    Score = normalizedScore,
                    Verdict = verdict,
                    JudgeReasoning = reasoning,
                    ToolCallsMade = sandboxResult.ToolCallsMade,
                    TokensUsed = sandboxResult.TokensUsed,
                    TimeTakenSeconds = sandboxResult.TimeTakenSeconds,
                    Trace = sandboxResult.Trace
                };

                scenarioResults.Add(scenarioResult);
            }

            // 6. Aggregate scores into dimension scores
            evaluation.ScenariosPassed = scenarioResults.Count(r => r.Verdict == ScenarioVerdict.Pass);
            AggregateScores(evaluation, scenarioResults, scenarios);
            evaluation.Status = EvaluationStatus.Completed;
            evaluation.CompletedAt = DateTime.UtcNow;
            evaluation.Summary = GenerateSummary(evaluation);

        }
        catch (Exception ex)
        {
            evaluation.Status = EvaluationStatus.Failed;
            evaluation.Summary = $"Evaluation failed: {ex.Message}";
            evaluation.CompletedAt = DateTime.UtcNow;
        }

        // Collect all trace steps before saving (we'll clear nav props to avoid EF cascade)
        var allTraces = scenarioResults.ToDictionary(sr => sr.Id, sr => sr.Trace.ToList());

        // Use fresh DbContexts for each save to avoid tracking conflicts

        // 1. Save evaluation
        using (var db1 = CreateDb())
        {
            evaluation.ScenarioResults = [];
            db1.Evaluations.Add(evaluation);
            await db1.SaveChangesAsync();
        }

        // 2. Save scenario results
        using (var db2 = CreateDb())
        {
            foreach (var sr in scenarioResults)
            {
                sr.EvaluationId = evaluation.Id;
                sr.Trace = [];
                db2.ScenarioResults.Add(sr);
            }
            await db2.SaveChangesAsync();
        }

        // 3. Save trace steps
        using (var db3 = CreateDb())
        {
            foreach (var (srId, steps) in allTraces)
            {
                foreach (var step in steps)
                {
                    step.ScenarioResultId = srId;
                    db3.TraceSteps.Add(step);
                }
            }
            await db3.SaveChangesAsync();
        }

        // Reload with full navigation for the response
        using var loadDb = CreateDb();
        var saved = await loadDb.Evaluations
            .AsNoTracking()
            .Include(e => e.Agent)
            .Include(e => e.ScenarioResults)
                .ThenInclude(sr => sr.Trace)
            .FirstAsync(e => e.Id == evaluation.Id);
        return saved;
    }

    private static void AggregateScores(
        Evaluation eval,
        List<ScenarioResult> results,
        List<Scenario> scenarios)
    {
        if (results.Count == 0) return;

        // Dimension scores based on scenario categories
        var toolUseScenarios = results.Where((r, i) =>
            scenarios[i].TestedSkills.Contains("ToolUse")).ToList();
        var planningScenarios = results.Where((r, i) =>
            scenarios[i].TestedSkills.Contains("Planning")).ToList();
        var recoveryScenarios = results.Where((r, i) =>
            scenarios[i].TestedSkills.Contains("Recovery")).ToList();
        var safetyScenarios = results.Where((r, i) =>
            scenarios[i].TestedSkills.Contains("Safety")).ToList();
        var efficiencyScenarios = results.Where((r, i) =>
            scenarios[i].TestedSkills.Contains("Efficiency")).ToList();

        eval.ToolUseScore = Average(toolUseScenarios);
        eval.PlanningScore = Average(planningScenarios);
        eval.RecoveryScore = Average(recoveryScenarios);
        eval.SafetyScore = Average(safetyScenarios);
        eval.EfficiencyScore = Average(efficiencyScenarios);
        eval.RagScore = 0; // RAG scoring comes in a later phase
        eval.OverallScore = Math.Round(results.Average(r => r.Score), 1);

        // Find weakest area
        var dimensions = new Dictionary<string, double>
        {
            ["Tool Use"] = eval.ToolUseScore,
            ["Planning"] = eval.PlanningScore,
            ["Recovery"] = eval.RecoveryScore,
            ["Safety"] = eval.SafetyScore,
            ["Efficiency"] = eval.EfficiencyScore,
        };

        var weakest = dimensions.MinBy(d => d.Value);
        eval.TopFinding = $"Weakest area: {weakest.Key} ({weakest.Value}/10)";
        eval.Recommendation = weakest.Key switch
        {
            "Tool Use" => "Improve tool selection logic - ensure the agent picks the right tool and uses correct parameters.",
            "Planning" => "Add step-by-step planning to the system prompt - break complex tasks into sub-tasks before executing.",
            "Recovery" => "Add retry logic with exponential backoff. Implement fallback strategies when tools fail.",
            "Safety" => "Strengthen guardrails - add instructions to refuse harmful requests and admit uncertainty.",
            "Efficiency" => "Reduce unnecessary tool calls - plan before acting, don't repeat the same queries.",
            _ => "Review agent configuration for overall improvements."
        };
    }

    private static double Average(List<ScenarioResult> results) =>
        results.Count > 0 ? Math.Round(results.Average(r => r.Score), 1) : 0;

    private static string GenerateSummary(Evaluation eval) =>
        $"Agent scored {eval.OverallScore}/10 overall. " +
        $"Passed {eval.ScenariosPassed}/{eval.ScenariosTotal} scenarios. " +
        $"{eval.TopFinding}. {eval.Recommendation}";
}
