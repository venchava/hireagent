using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Agents.SampleAgents;
using HireAgent.Api.Data;

namespace HireAgent.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeedController : ControllerBase
{
    private readonly AppDbContext _db;

    public SeedController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// POST /api/seed - Create the 3 sample agents (GoodAgent, MediumAgent, BadAgent)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult> SeedSampleAgents()
    {
        var existing = await _db.Agents.CountAsync();
        if (existing > 0)
            return Ok(new { message = $"Already have {existing} agents. Delete them first or skip seeding." });

        var agents = SampleAgentFactory.CreateAll();
        _db.Agents.AddRange(agents);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Sample agents created",
            agents = agents.Select(a => new { a.Id, a.Name, a.Description })
        });
    }

    /// <summary>
    /// GET /api/seed/health - Health check
    /// </summary>
    [HttpGet("health")]
    public ActionResult Health()
    {
        return Ok(new
        {
            status = "healthy",
            service = "HireAgent API",
            timestamp = DateTime.UtcNow
        });
    }
}
