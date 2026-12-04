namespace cinema_backend.API.Models;

public class OtpRequestModel { public string? Email { get; set; } }
public class VerifyOtpModel { public string? Email { get; set; } public string? Otp { get; set; } }
public class ResetPasswordModel { public string? Email { get; set; } public string? Otp { get; set; } public string? NewPassword { get; set; } }
public class UpdateProfileModel { public string? Surname { get; set; } public string? GivenName { get; set; } public string? Phone { get; set; } }
public class UpdateRoleModel { public string? UserId { get; set; } public string? Role { get; set; } }
