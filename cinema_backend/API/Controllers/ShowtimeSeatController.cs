
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class ShowtimeSeatController : BaseController
{
    [HttpGet]
    public IEnumerable<ShowtimeSeat> GetShowtimeSeats()
    {
        return Provider.ShowtimeSeat.GetShowtimeSeats();
    }

    [HttpGet("{id}")]
    public ShowtimeSeat? GetShowtimeSeat(short id)
    {
        return Provider.ShowtimeSeat.GetShowtimeSeats(id);
    }

    [HttpGet("Showtime/{id}")]
    public IEnumerable<ShowtimeSeat> GetByShowtime(short id)
    {
        return Provider.ShowtimeSeat.GetByShowtime(id);
    }

    [HttpPost("AddRange")]
    public int AddRange(IEnumerable<ShowtimeSeat> seats)
    {
        return Provider.ShowtimeSeat.AddRange(seats);
    }

    [HttpPut("Lock/{id}")]
    public int LockSeat(short id, [FromQuery] short orderId)
    {
        return Provider.ShowtimeSeat.LockSeat(id, orderId);
    }

    [HttpPut("Unlock/{id}")]
    public int UnlockSeat(short id, short orderId)
    {
        return Provider.ShowtimeSeat.UnlockSeat(id, orderId);
    }

    [HttpPut("Book/{id}")]
    public int BookSeat(short id, [FromQuery] short orderId)
    {
        return Provider.ShowtimeSeat.BookSeat(id, orderId);
    }

    [HttpPut("ReleaseExpired")]
    public int ReleaseExpiredSeats()
    {
        return Provider.ShowtimeSeat.ReleaseExpiredSeats();
    }
}
