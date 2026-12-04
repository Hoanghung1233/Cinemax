
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class TicketController : BaseController
{
    [HttpGet]
    public IEnumerable<Ticket> GetTickets()
    {
        return Provider.Ticket.GetTickets();
    }
    [HttpGet("{id}")]
    public Ticket? GetTicket(short id)
    {
        return Provider.Ticket.GetTicket(id);
    }
    [HttpGet("Order/{orderId}")]
    public IEnumerable<Ticket> GetByOrder(short orderId)
    {
        return Provider.Ticket.GetByOrder(orderId);
    }
    [HttpGet("QRCode/{qrCode}")]
    public Ticket? GetByQRCode(string qrCode)
    {
        return Provider.Ticket.GetByQRCode(qrCode);
    }
    [HttpPut("CheckIn")]
    public IActionResult CheckIn(string qrCode)
    {
        int result = Provider.Ticket.CheckIn(qrCode);
        if (result == 0)
            return BadRequest("Vé không hợp lệ hoặc đã được sử dụng!");
        return Ok("Check-in thành công!");
    }
}
