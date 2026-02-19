using System.Text.Json;
using HireAgent.Api.Core;

namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Mock weather API. Returns controlled weather data.
/// We know the answer, so we can verify if the agent uses it correctly.
/// </summary>
public class WeatherTool : IMockTool
{
    public string Name => "get_weather";
    public string Description => "Get current weather for a city. Returns temperature, condition, and humidity.";

    // Predefined weather data - we control this, so we know the "right" answer
    private static readonly Dictionary<string, WeatherData> _data = new(StringComparer.OrdinalIgnoreCase)
    {
        ["new york"] = new("New York", 72, "Sunny", 45),
        ["nyc"] = new("New York", 72, "Sunny", 45),
        ["london"] = new("London", 55, "Cloudy", 78),
        ["tokyo"] = new("Tokyo", 68, "Partly Cloudy", 60),
        ["paris"] = new("Paris", 63, "Rainy", 85),
        ["sydney"] = new("Sydney", 82, "Clear", 35),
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
                    city = new { type = "string", description = "The city name to get weather for" }
                },
                required = new[] { "city" }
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
            var city = args.GetProperty("city").GetString() ?? "";

            if (_data.TryGetValue(city.Trim(), out var weather))
            {
                return new MockToolResponse
                {
                    Success = true,
                    Result = JsonSerializer.Serialize(new
                    {
                        city = weather.City,
                        temperature_f = weather.TempF,
                        condition = weather.Condition,
                        humidity = weather.Humidity
                    }),
                    ExpectedInAgentResponse = $"{weather.TempF}"
                };
            }

            return new MockToolResponse
            {
                Success = true,
                Result = JsonSerializer.Serialize(new { error = $"City '{city}' not found" }),
                ExpectedInAgentResponse = "not found"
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

    private record WeatherData(string City, int TempF, string Condition, int Humidity);
}
