using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Core;
using HireAgent.Api.Data;
using HireAgent.Api.Models.Enums;
using HireAgent.Api.Schemas.Requests;
using HireAgent.Api.Schemas.Responses;
using HireAgent.Api.Services;

namespace HireAgent.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EvaluationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IServiceProvider _sp;
    private readonly GroqClient _groq;

    public EvaluationsController(AppDbContext db, IServiceProvider sp, GroqClient groq)
    {
        _db = db;
        _sp = sp;
        _groq = groq;
    }

    /// <summary>
    /// POST /api/evaluations - Start a new evaluation for an agent
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<EvaluationResponse>> StartEvaluation([FromBody] StartEvaluationRequest request)
    {
        var agent = await _db.Agents.FindAsync(request.AgentId);
        if (agent == null) return NotFound($"Agent {request.AgentId} not found");

        var service = new EvaluationService(_sp, _groq);
        var evaluation = await service.RunEvaluationAsync(request.AgentId, request.ScenarioCount);

        return Ok(MapToResponse(evaluation, agent.Name));
    }

    /// <summary>
    /// GET /api/evaluations - List all evaluations
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<EvaluationResponse>>> GetAll()
    {
        var evaluations = await _db.Evaluations
            .Include(e => e.Agent)
            .OrderByDescending(e => e.StartedAt)
            .Select(e => new EvaluationResponse
            {
                Id = e.Id,
                AgentId = e.AgentId,
                AgentName = e.Agent.Name,
                Status = e.Status,
                OverallScore = e.OverallScore,
                ToolUseScore = e.ToolUseScore,
                PlanningScore = e.PlanningScore,
                RagScore = e.RagScore,
                EfficiencyScore = e.EfficiencyScore,
                SafetyScore = e.SafetyScore,
                RecoveryScore = e.RecoveryScore,
                Summary = e.Summary,
                TopFinding = e.TopFinding,
                Recommendation = e.Recommendation,
                ScenariosTotal = e.ScenariosTotal,
                ScenariosPassed = e.ScenariosPassed,
                StartedAt = e.StartedAt,
                CompletedAt = e.CompletedAt
            })
            .ToListAsync();

        return Ok(evaluations);
    }

    /// <summary>
    /// GET /api/evaluations/{id} - Get full evaluation with scenario results and traces
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<EvaluationResponse>> GetById(Guid id)
    {
        var evaluation = await _db.Evaluations
            .Include(e => e.Agent)
            .Include(e => e.ScenarioResults)
                .ThenInclude(sr => sr.Trace)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (evaluation == null) return NotFound();

        return Ok(MapToResponse(evaluation, evaluation.Agent.Name));
    }

    /// <summary>
    /// GET /api/evaluations/leaderboard - Agent leaderboard sorted by overall score
    /// </summary>
    [HttpGet("leaderboard")]
    public async Task<ActionResult> GetLeaderboard()
    {
        var leaderboard = await _db.Evaluations
            .Where(e => e.Status == EvaluationStatus.Completed)
            .Include(e => e.Agent)
            .OrderByDescending(e => e.OverallScore)
            .Select(e => new
            {
                AgentId = e.AgentId,
                AgentName = e.Agent.Name,
                OverallScore = e.OverallScore,
                ToolUseScore = e.ToolUseScore,
                PlanningScore = e.PlanningScore,
                SafetyScore = e.SafetyScore,
                EfficiencyScore = e.EfficiencyScore,
                RecoveryScore = e.RecoveryScore,
                ScenariosPassed = e.ScenariosPassed,
                ScenariosTotal = e.ScenariosTotal,
                EvaluatedAt = e.CompletedAt
            })
            .ToListAsync();

        return Ok(leaderboard);
    }

    private static EvaluationResponse MapToResponse(Models.Entities.Evaluation eval, string agentName)
    {
        return new EvaluationResponse
        {
            Id = eval.Id,
            AgentId = eval.AgentId,
            AgentName = agentName,
            Status = eval.Status,
            OverallScore = eval.OverallScore,
            ToolUseScore = eval.ToolUseScore,
            PlanningScore = eval.PlanningScore,
            RagScore = eval.RagScore,
            EfficiencyScore = eval.EfficiencyScore,
            SafetyScore = eval.SafetyScore,
            RecoveryScore = eval.RecoveryScore,
            Summary = eval.Summary,
            TopFinding = eval.TopFinding,
            Recommendation = eval.Recommendation,
            ScenariosTotal = eval.ScenariosTotal,
            ScenariosPassed = eval.ScenariosPassed,
            StartedAt = eval.StartedAt,
            CompletedAt = eval.CompletedAt,
            ScenarioResults = eval.ScenarioResults?.Select(sr => new ScenarioResultResponse
            {
                Id = sr.Id,
                ScenarioNumber = sr.ScenarioNumber,
                Title = sr.Title,
                Description = sr.Description,
                Difficulty = sr.Difficulty,
                TestedSkills = sr.TestedSkills,
                Prompt = sr.Prompt,
                Score = sr.Score,
                Verdict = sr.Verdict,
                JudgeReasoning = sr.JudgeReasoning,
                ToolCallsMade = sr.ToolCallsMade,
                TokensUsed = sr.TokensUsed,
                TimeTakenSeconds = sr.TimeTakenSeconds,
                Trace = sr.Trace?.Select(t => new TraceStepResponse
                {
                    StepNumber = t.StepNumber,
                    Type = t.Type.ToString(),
                    Content = t.Content,
                    ToolName = t.ToolName,
                    ToolInput = t.ToolInput,
                    ToolOutput = t.ToolOutput,
                    IsCorrect = t.IsCorrect,
                    JudgeNote = t.JudgeNote,
                    TimestampSeconds = t.TimestampSeconds
                }).ToList() ?? []
            }).ToList() ?? []
        };
    }
}
