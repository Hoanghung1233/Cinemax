
namespace cinema_backend.API.Models.Dashboard;

public class DashboardResponse
{
    public DashboardOverview Overview { get; set; } = new();

    public List<DashboardRevenue> Revenues { get; set; } = [];

    public List<DashboardRecentOrder> RecentOrders { get; set; } = [];
}
