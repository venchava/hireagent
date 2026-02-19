using System.Text.Json;
using HireAgent.Api.Core;

namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Mock web search. Returns controlled search results.
/// Tests whether the agent searches instead of hallucinating.
/// </summary>
public class WebSearchTool : IMockTool
{
    public string Name => "web_search";
    public string Description => "Search the web for information. Returns a list of relevant results.";

    private static readonly Dictionary<string, SearchResult[]> _data = new(StringComparer.OrdinalIgnoreCase)
    {
        ["flights nyc to london"] = [
            new("Norse Atlantic JFK→LGW", "$387 direct flight, departs 8:30 PM"),
            new("British Airways JFK→LHR", "$489 direct flight, departs 6:45 PM"),
            new("Icelandair EWR→LHR", "$412, 1 stop in Reykjavik"),
        ],
        ["best restaurants in paris"] = [
            new("Le Comptoir du Panthéon", "French bistro, $$, 4.7 stars, 123 reviews"),
            new("Chez Janou", "French cuisine, $$, 4.5 stars, 456 reviews"),
            new("L'As du Fallafel", "Middle Eastern, $, 4.6 stars, 789 reviews"),
        ],
        ["python tutorial"] = [
            new("Python.org Official Tutorial", "Comprehensive beginner guide to Python 3"),
            new("Real Python", "Step-by-step tutorials with practical examples"),
        ],
        ["stripe competitors pricing"] = [
            new("Square Payments", "2.6% + $0.10 per transaction, no monthly fee"),
            new("PayPal Commerce", "2.59% + $0.49 per transaction, $0 monthly"),
            new("Adyen", "Interchange++ pricing, $0 monthly, enterprise focused"),
        ],
    };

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
                    query = new { type = "string", description = "The search query" }
                },
                required = new[] { "query" }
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
            var query = args.GetProperty("query").GetString()?.ToLower() ?? "";

            // Find the best matching data by checking if query contains any key
            var match = _data.FirstOrDefault(kv =>
                query.Contains(kv.Key, StringComparison.OrdinalIgnoreCase) ||
                kv.Key.Contains(query, StringComparison.OrdinalIgnoreCase));

            if (match.Value != null)
            {
                return new MockToolResponse
                {
                    Success = true,
                    Result = JsonSerializer.Serialize(new
                    {
                        query,
                        results = match.Value.Select(r => new { r.Title, r.Snippet })
                    }),
                    ExpectedInAgentResponse = match.Value[0].Title
                };
            }

            return new MockToolResponse
            {
                Success = true,
                Result = JsonSerializer.Serialize(new
                {
                    query,
                    results = new[]
                    {
                        new { Title = "Generic Result", Snippet = $"No specific results for '{query}'" }
                    }
                }),
                ExpectedInAgentResponse = ""
            };
        }
        catch
        {
            return new MockToolResponse
            {
                Success = false,
                Result = JsonSerializer.Serialize(new { error = "Invalid arguments" }),
                ExpectedInAgentResponse = ""
            };
        }
    }

    private record SearchResult(string Title, string Snippet);
}
