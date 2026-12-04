using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class TheaterController : BaseController
{
    [HttpGet]
    public IEnumerable<Theater>  GetTheaters()
    {
        return Provider.Theater.GetTheaters();
    }
    [HttpGet("{id}")]
    public Theater? GetTheater(short id)
    {
        return Provider.Theater.GetTheater(id);
    }
    [HttpPost]
    public IEnumerable<Theater> Add(Theater obj)
    {
        return Provider.Theater.Add(obj);
    }
    [HttpPut]
    public int Edit(Theater obj)
    {
        return Provider.Theater.Edit(obj);
    }

    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Theater.Delete(id);
    }
    
}