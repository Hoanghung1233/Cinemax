namespace cinema_backend.API.Models;

public class LoginResult
{
    public bool Success { get; set; }
    public string? Token { get; set; }
    public string Message { get; set; } = null!;
    public string? UserId { get; set; }
}