using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class SeatController : BaseController
{
    [HttpGet]
    public IEnumerable<Seat>  GetSeats()
    {
        return Provider.Seat.GetSeats();
    }
    [HttpGet("{id}")]
    public Seat? GetSeat(short id)
    {
        return Provider.Seat.GetSeats(id);
    }
    [HttpPost]
    public IEnumerable<Seat> Add(Seat obj)
    {
        return Provider.Seat.Add(obj);
    }
    [HttpPut]
    public int Edit(Seat obj)
    {
        return Provider.Seat.Edit(obj);
    }

    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Seat.Delete(id);
    }
    
}