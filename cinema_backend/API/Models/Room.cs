namespace cinema_backend.API.Models;

public class Room
{
    public short RoomId{get; set;}
    public short TheaterId{get; set;}

    public string RoomName{get; set;} = null!;
    public short TotalSeats{get; set;} 
    public string? NodeId{get; set;}

}