namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Central registry of all mock tools.
/// The sandbox uses this to give agents the right tools for each scenario.
/// </summary>
public static class ToolRegistry
{
    private static readonly Dictionary<string, IMockTool> _tools = new()
    {
        ["get_weather"] = new WeatherTool(),
        ["web_search"] = new WebSearchTool(),
        ["calculator"] = new CalculatorTool(),
        ["order_lookup"] = new OrderLookupTool(),
    };

    public static IMockTool? Get(string name) =>
        _tools.GetValueOrDefault(name);

    public static List<IMockTool> GetByNames(IEnumerable<string> names) =>
        names.Select(n => _tools.GetValueOrDefault(n)).Where(t => t != null).ToList()!;

    public static List<IMockTool> GetAll() =>
        _tools.Values.ToList();

    public static List<string> AllToolNames =>
        _tools.Keys.ToList();
}
