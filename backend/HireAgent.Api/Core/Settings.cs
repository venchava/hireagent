namespace HireAgent.Api.Core;

public class GroqSettings
{
    public string ApiKey { get; set; } = "";
    public string Model { get; set; } = "llama-3.1-70b-versatile";
    public string JudgeModel { get; set; } = "llama-3.1-70b-versatile";
    public string BaseUrl { get; set; } = "https://api.groq.com/openai/v1";
}
