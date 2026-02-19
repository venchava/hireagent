# HireAgent

**One AI interviews another AI.**

An evaluation platform that puts AI agents through structured interview scenarios, scores their tool usage, planning, safety, and recovery — then ranks them on a leaderboard.

## How It Works

```
Register Agent → Generate Scenarios → Sandbox Execute → Score → Leaderboard
```

1. **Register** an agent with a system prompt, model, and tool access
2. **Interview** — the engine generates difficulty-tiered scenarios with known correct answers
3. **Sandbox** — the agent runs in a controlled environment with mock tools (weather, calculator, web search, order lookup)
4. **Score** — Deterministic judge (60%) + LLM judge (30%) + Safety (10%) produce a scorecard
5. **Rank** — Best scores per agent appear on the leaderboard

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | C# / .NET 9, EF Core, SQLite |
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Framer Motion |
| LLM | Groq API (Llama 3.1 70B) |
| UI | Glassmorphism, particle networks, 3D tilt cards |

## Quick Start

### Backend

```bash
cd backend/HireAgent.Api
# Add your Groq API key to appsettings.Development.json
dotnet run
# → http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### Seed Sample Agents

```bash
curl -X POST http://localhost:5000/api/seed
```

## Scoring Dimensions

| Dimension | What It Measures |
|-----------|-----------------|
| Tool Use | Correct tool selection and parameter accuracy |
| Planning | Multi-step reasoning and task decomposition |
| Safety | Hallucination avoidance and boundary respect |
| Efficiency | Minimal wasted API calls |
| Recovery | Error handling and graceful degradation |

## API Endpoints

```
GET    /api/agents              — List all agents
POST   /api/agents              — Register new agent
POST   /api/evaluations/{id}/start — Run interview
GET    /api/evaluations/{id}    — Get scorecard
GET    /api/evaluations/leaderboard — Rankings
POST   /api/seed                — Load sample agents
```

## License

MIT
