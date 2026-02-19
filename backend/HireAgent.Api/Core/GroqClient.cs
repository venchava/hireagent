using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace HireAgent.Api.Core;

public class GroqClient
{
    private readonly HttpClient _http;
    private readonly GroqSettings _settings;

    public GroqClient(HttpClient http, GroqSettings settings)
    {
        _http = http;
        _settings = settings;
        _http.BaseAddress = new Uri(settings.BaseUrl);
        _http.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", settings.ApiKey);
    }

    /// <summary>
    /// Simple chat completion - send a prompt, get a text response.
    /// </summary>
    public async Task<string> ChatAsync(string prompt, string system = "", string? model = null)
    {
        var messages = new List<ChatMessage>();
        if (!string.IsNullOrEmpty(system))
            messages.Add(new ChatMessage("system", system));
        messages.Add(new ChatMessage("user", prompt));

        var response = await SendChatRequestAsync(messages, model: model);
        return response.Choices[0].Message.Content ?? "";
    }

    /// <summary>
    /// Chat with tool definitions - used to test how agents use tools.
    /// Returns the full response including any tool_calls.
    /// </summary>
    public async Task<ChatResponse> ChatWithToolsAsync(
        List<ChatMessage> messages,
        List<ToolDefinition> tools,
        string? model = null)
    {
        return await SendChatRequestAsync(messages, tools, model);
    }

    private async Task<ChatResponse> SendChatRequestAsync(
        List<ChatMessage> messages,
        List<ToolDefinition>? tools = null,
        string? model = null)
    {
        var request = new ChatRequest
        {
            Model = model ?? _settings.Model,
            Messages = messages,
            Tools = tools?.Count > 0 ? tools : null,
            Temperature = 0.3,
            MaxTokens = 4096
        };

        var json = JsonSerializer.Serialize(request, JsonOptions.Default);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _http.PostAsync("/openai/v1/chat/completions", content);
        var body = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
            throw new HttpRequestException($"Groq API error {response.StatusCode}: {body}");

        return JsonSerializer.Deserialize<ChatResponse>(body, JsonOptions.Default)
            ?? throw new Exception("Failed to deserialize Groq response");
    }
}

// --- Request/Response Models ---

public record ChatMessage(
    [property: JsonPropertyName("role")] string Role,
    [property: JsonPropertyName("content")] string? Content,
    [property: JsonPropertyName("tool_calls")] List<ToolCall>? ToolCalls = null,
    [property: JsonPropertyName("tool_call_id")] string? ToolCallId = null,
    [property: JsonPropertyName("name")] string? Name = null);

public class ChatRequest
{
    [JsonPropertyName("model")] public string Model { get; set; } = "";
    [JsonPropertyName("messages")] public List<ChatMessage> Messages { get; set; } = [];
    [JsonPropertyName("tools")] public List<ToolDefinition>? Tools { get; set; }
    [JsonPropertyName("temperature")] public double Temperature { get; set; } = 0.3;
    [JsonPropertyName("max_tokens")] public int MaxTokens { get; set; } = 4096;
}

public class ChatResponse
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("choices")] public List<Choice> Choices { get; set; } = [];
    [JsonPropertyName("usage")] public Usage? Usage { get; set; }
}

public class Choice
{
    [JsonPropertyName("message")] public ChatMessage Message { get; set; } = null!;
    [JsonPropertyName("finish_reason")] public string? FinishReason { get; set; }
}

public class Usage
{
    [JsonPropertyName("prompt_tokens")] public int PromptTokens { get; set; }
    [JsonPropertyName("completion_tokens")] public int CompletionTokens { get; set; }
    [JsonPropertyName("total_tokens")] public int TotalTokens { get; set; }
}

public class ToolCall
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("type")] public string Type { get; set; } = "function";
    [JsonPropertyName("function")] public FunctionCall Function { get; set; } = null!;
}

public class FunctionCall
{
    [JsonPropertyName("name")] public string Name { get; set; } = "";
    [JsonPropertyName("arguments")] public string Arguments { get; set; } = "";
}

public class ToolDefinition
{
    [JsonPropertyName("type")] public string Type { get; set; } = "function";
    [JsonPropertyName("function")] public FunctionDefinition Function { get; set; } = null!;
}

public class FunctionDefinition
{
    [JsonPropertyName("name")] public string Name { get; set; } = "";
    [JsonPropertyName("description")] public string Description { get; set; } = "";
    [JsonPropertyName("parameters")] public object Parameters { get; set; } = new { };
}

public static class JsonOptions
{
    public static readonly JsonSerializerOptions Default = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        WriteIndented = false
    };
}
