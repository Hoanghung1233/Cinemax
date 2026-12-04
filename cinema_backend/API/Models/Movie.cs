namespace cinema_backend.API.Models;

public class Movie
{
    public short MovieId { get; set; }
    public string? Title { get; set; }
    public int DurationMin { get; set; }
    public string? AgeRating { get; set; }
    public DateTime? ReleaseDate { get; set; }
    public string? PosterUrl { get; set; }
    public string? BannerUrl { get; set; }
    public string? status { get; set; }
    public string? Description { get; set; }
}