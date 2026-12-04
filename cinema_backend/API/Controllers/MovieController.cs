using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class MovieController : BaseController
{
    [HttpGet]
    public IEnumerable<Movie> GetMovies()
    {
        return Provider.Movie.GetMovies();
    }
    [HttpGet("{id}")]
    public Movie? GetMovies(short id)
    {
        return Provider.Movie.GetMovies(id);
    }
    [HttpPost]
    public int Add(Movie obj)
    {
        return Provider.Movie.Add(obj);
    }
    [HttpPut]
    public int Edit(Movie obj)
    {
        return Provider.Movie.Edit(obj);
    }
    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Movie.Delete(id);
    }
    [HttpPost("UploadImage")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadImage(IFormFile file, string folder)
    {
        try
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "Chưa chọn ảnh." });

            string url = await Provider.Movie.UploadImage(file, folder);

            return Ok(new { url });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}