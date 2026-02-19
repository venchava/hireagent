using Microsoft.EntityFrameworkCore;
using HireAgent.Api.Core;
using HireAgent.Api.Data;
using HireAgent.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// --- Configuration ---
var groqSettings = builder.Configuration.GetSection("Groq").Get<GroqSettings>() ?? new GroqSettings();
builder.Services.AddSingleton(groqSettings);

// --- Services ---
builder.Services.AddHttpClient<GroqClient>();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<EvaluationService>();
builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
    });
});

var app = builder.Build();

// --- Middleware ---
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.MapControllers();

// --- Auto-create database ---
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
}

Console.WriteLine("===========================================");
Console.WriteLine("  HireAgent API - Agent Evaluation Platform");
Console.WriteLine("  http://localhost:5000");
Console.WriteLine("===========================================");

app.Run("http://localhost:5000");
