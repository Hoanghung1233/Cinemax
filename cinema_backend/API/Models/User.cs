namespace cinema_backend.API.Models;

public class User
{
    public string? UserId { get; set; }
    public string? Email { get; set; }
    public string? Password { get; set; }
    public string? Phone { get; set; }
    public string? Surname { get; set; }
    public string? GivenName { get; set; }
    public Role Role { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsEmailVerified { get; set; }
}
