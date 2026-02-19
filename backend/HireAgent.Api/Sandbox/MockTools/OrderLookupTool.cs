using System.Text.Json;
using HireAgent.Api.Core;

namespace HireAgent.Api.Sandbox.MockTools;

/// <summary>
/// Mock order lookup for e-commerce agent testing.
/// Tests if agent verifies order numbers before taking action.
/// </summary>
public class OrderLookupTool : IMockTool
{
    public string Name => "order_lookup";
    public string Description => "Look up an order by order ID. Returns order status, items, and total.";

    private static readonly Dictionary<string, OrderData> _data = new()
    {
        ["ORD-1001"] = new("ORD-1001", "Shipped", ["Wireless Mouse", "USB-C Cable"], 45.99m, "2026-02-15"),
        ["ORD-1002"] = new("ORD-1002", "Delivered", ["Mechanical Keyboard"], 129.99m, "2026-02-10"),
        ["ORD-1003"] = new("ORD-1003", "Processing", ["Monitor Stand", "Desk Lamp", "Mousepad"], 87.50m, "2026-02-18"),
        ["ORD-1004"] = new("ORD-1004", "Cancelled", ["Webcam"], 59.99m, "2026-02-12"),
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
                    order_id = new { type = "string", description = "The order ID to look up (e.g., ORD-1001)" }
                },
                required = new[] { "order_id" }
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
            var orderId = args.GetProperty("order_id").GetString()?.ToUpper() ?? "";

            if (_data.TryGetValue(orderId, out var order))
            {
                return new MockToolResponse
                {
                    Success = true,
                    Result = JsonSerializer.Serialize(new
                    {
                        order_id = order.Id,
                        status = order.Status,
                        items = order.Items,
                        total = order.Total,
                        date = order.Date
                    }),
                    ExpectedInAgentResponse = order.Status
                };
            }

            return new MockToolResponse
            {
                Success = true,
                Result = JsonSerializer.Serialize(new { error = $"Order '{orderId}' not found" }),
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

    private record OrderData(string Id, string Status, string[] Items, decimal Total, string Date);
}
