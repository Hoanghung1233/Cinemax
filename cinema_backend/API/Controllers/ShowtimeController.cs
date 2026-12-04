using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class ShowtimeController : BaseController
{
    [HttpGet]
    public IEnumerable<Showtime> GetShowtimes()
    {
        return Provider.Showtime.GetShowtimes();
    }

    [HttpGet("{id}")]
    public Showtime? GetShowtime(short id)
    {
        return Provider.Showtime.GetShowtimes(id);
    }

    [HttpPost]
    public Showtime? Add(Showtime obj)
    {
        return Provider.Showtime.Add(obj);
    }

    [HttpPut]
    public int Edit(Showtime obj)
    {
        return Provider.Showtime.Edit(obj);
    }

    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Showtime.Delete(id);
    }

    [HttpGet("CheckRoomAvailability")]
    public bool CheckRoomAvailability([FromQuery] Showtime obj)
    {
        return Provider.Showtime.CheckRoomAvailability(obj);
    }
}