namespace cinema_backend.API.Models;

public class Showtime
{
    public short ShowtimeId { get; set; }
    public short MovieId { get; set; }
    public short RoomId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public decimal BasePrice { get; set; }
}