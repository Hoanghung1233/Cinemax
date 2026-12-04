using cinema_backend.API.Models.Dashboard;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : BaseController
{
    [HttpGet]
    public DashboardResponse GetDashboard()
    {
        return Provider.Dashboard.GetDashboard();
    }
}