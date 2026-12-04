
using System.Data;
using cinema_backend.API.Models.Dashboard;
using Dapper;

namespace cinema_backend.API.Models;

public class DashboardRepository
{
    private readonly IDbConnection connection;

    public DashboardRepository(IDbConnection connection)
    {
        this.connection = connection;
    }
    public DashboardResponse GetDashboard()
    {
        using var result = connection.QueryMultiple("dbo.sp_Dashboard_GetData", commandType: CommandType.StoredProcedure);
        var overview = result.Read<DashboardOverview>().Single();
        var revenues = result.Read<DashboardRevenue>().ToList();
        var recentOrders = result.Read<DashboardRecentOrder>().ToList();
        return new DashboardResponse
        {
            Overview = overview,
            Revenues = revenues,
            RecentOrders = recentOrders
        };
    }
}
