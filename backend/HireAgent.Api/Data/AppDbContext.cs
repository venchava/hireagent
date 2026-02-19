using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Models.Entities;

namespace HireAgent.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<Models.Entities.Evaluation> Evaluations => Set<Models.Entities.Evaluation>();
    public DbSet<ScenarioResult> ScenarioResults => Set<ScenarioResult>();
    public DbSet<TraceStep> TraceSteps => Set<TraceStep>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Agent>(e =>
        {
            e.HasKey(a => a.Id);
            e.Property(a => a.ToolNames)
                .HasConversion(
                    v => string.Join(',', v),
                    v => v.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList());
        });

        modelBuilder.Entity<Models.Entities.Evaluation>(e =>
        {
            e.HasKey(ev => ev.Id);
            e.HasOne(ev => ev.Agent).WithMany().HasForeignKey(ev => ev.AgentId);
            e.HasMany(ev => ev.ScenarioResults).WithOne(sr => sr.Evaluation)
                .HasForeignKey(sr => sr.EvaluationId);
        });

        modelBuilder.Entity<ScenarioResult>(e =>
        {
            e.HasKey(sr => sr.Id);
            e.Property(sr => sr.TestedSkills)
                .HasConversion(
                    v => string.Join(',', v),
                    v => v.Split(',', StringSplitOptions.RemoveEmptyEntries));
            e.HasMany(sr => sr.Trace).WithOne().HasForeignKey(t => t.ScenarioResultId);
        });

        modelBuilder.Entity<TraceStep>(e =>
        {
            e.HasKey(t => t.Id);
        });
    }
}
