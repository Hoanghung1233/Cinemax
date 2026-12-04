namespace cinema_backend.API.Models;

public class ShowtimeSeat
{
    public short ShowtimeSeatId { get; set; }
    public short ShowtimeId { get; set; }
    public short SeatId { get; set; }
    public string? SeatRow { get; set; }
    public string? SeatNumber { get; set; }
    public decimal Price { get; set; }
    public string? Status { get; set; }
    public int Version { get; set; }
    public DateTime? LockedUntil { get; set; }
    public short? LockedByOrderId { get; set; }
}