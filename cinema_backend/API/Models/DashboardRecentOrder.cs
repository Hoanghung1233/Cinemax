
namespace cinema_backend.API.Models.Dashboard;

public class DashboardRecentOrder
{
    public short OrderId { get; set; }

    public decimal TotalAmount { get; set; }

    public string PaymentMethod { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
