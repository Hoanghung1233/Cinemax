
namespace cinema_backend.API.Models;

public class Ticket
{
    public short TicketId { get; set; }
    public short OrderId { get; set; }
    public short ShowtimeSeatId { get; set; }
    public string? QrCode { get; set; }
    public string Status { get; set; } = "VALID";
    public DateTime? CheckingAt { get; set; }
}
