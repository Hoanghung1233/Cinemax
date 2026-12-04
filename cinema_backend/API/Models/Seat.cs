namespace cinema_backend.API.Models;

public class Seat
{
    public short SeatId { get; set; }
    public short RoomId { get; set; }
    public string? RoomName { get; set; }
    public string? SeatRow { get; set; } = null!;
    public string? SeatNumber { get; set; } = null!;
    public string? SeatType { get; set; } = null!;
}