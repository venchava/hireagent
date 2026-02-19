using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Data;
using HireAgent.Api.Models.Entities;
using HireAgent.Api.Models.Enums;
using HireAgent.Api.Sandbox.MockTools;
using HireAgent.Api.Schemas.Requests;
using HireAgent.Api.Schemas.Responses;

namespace HireAgent.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AgentsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AgentsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// GET /api/agents - List all registered agents
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<AgentResponse>>> GetAll()
    {
        var agents = await _db.Agents
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AgentResponse
            {
                Id = a.Id,
                Name = a.Name,
                Description = a.Description,
                SourceType = a.SourceType,
                Model = a.Model,
                ToolNames = a.ToolNames,
                CreatedAt = a.CreatedAt
            })
            .ToListAsync();

        return Ok(agents);
    }

    /// <summary>
    /// GET /api/agents/{id} - Get a single agent
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<AgentResponse>> GetById(Guid id)
    {
        var agent = await _db.Agents.FindAsync(id);
        if (agent == null) return NotFound();

        return Ok(new AgentResponse
        {
            Id = agent.Id,
            Name = agent.Name,
            Description = agent.Description,
            SourceType = agent.SourceType,
            Model = agent.Model,
            ToolNames = agent.ToolNames,
            CreatedAt = agent.CreatedAt
        });
    }

    /// <summary>
    /// POST /api/agents - Register a new agent to evaluate
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<AgentResponse>> Create([FromBody] CreateAgentRequest request)
    {
        var agent = new Agent
        {
            Name = request.Name,
            Description = request.Description,
            SourceType = request.SourceType,
            SystemPrompt = request.SystemPrompt,
            Model = request.Model,
            ToolNames = request.ToolNames,
            ApiEndpoint = request.ApiEndpoint
        };

        _db.Agents.Add(agent);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = agent.Id }, new AgentResponse
        {
            Id = agent.Id,
            Name = agent.Name,
            Description = agent.Description,
            SourceType = agent.SourceType,
            Model = agent.Model,
            ToolNames = agent.ToolNames,
            CreatedAt = agent.CreatedAt
        });
    }

    /// <summary>
    /// DELETE /api/agents/{id} - Remove an agent
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var agent = await _db.Agents.FindAsync(id);
        if (agent == null) return NotFound();

        _db.Agents.Remove(agent);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>
    /// GET /api/agents/tools - List all available mock tools
    /// </summary>
    [HttpGet("tools")]
    public ActionResult<List<object>> GetAvailableTools()
    {
        var tools = ToolRegistry.GetAll().Select(t => new
        {
            name = t.Name,
            description = t.Description
        });
        return Ok(tools);
    }
}
