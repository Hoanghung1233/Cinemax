
namespace cinema_backend.API.Models.Dashboard;

public class DashboardOverview
{
    public long TotalMovies { get; set; }

    public long TotalTheaters { get; set; }

    public long TotalRooms { get; set; }

    public long TotalOrders { get; set; }

    public long TotalTickets { get; set; }

    public long SuccessfulPayments { get; set; }

    public decimal TotalRevenue { get; set; }
}
