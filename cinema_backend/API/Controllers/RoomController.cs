using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class RoomController : BaseController
{
    [HttpGet]
    public IEnumerable<Room> GetRooms()
    {
        return Provider.Room.GetRooms();
    }
    [HttpGet("{id}")]
    public Room? GetRooms(short id)
    {
        return Provider.Room.GetRooms(id);
    }
    [HttpPost]
    public IEnumerable<Room> Add(Room obj)
    {
        return Provider.Room.Add(obj);
    }
    [HttpPut]
    public int Edit(Room obj)
    {
        return Provider.Room.Edit(obj);
    }
    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Room.Delete(id);
    }
    
}