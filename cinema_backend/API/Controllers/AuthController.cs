using cinema_backend.API.Models;
using cinema_backend.Services;
using Microsoft.AspNetCore.Mvc;
namespace cinema_backend.API.Controller;

[ApiController, Route("api/[controller]")]
public class AuthController : BaseController
{
    private readonly IConfiguration _configuration;
    private readonly EmailService _email;
    public AuthController(IConfiguration configuration, EmailService email) { _configuration=configuration; _email=email; }

    [HttpPost("register")]
    public async Task<IActionResult> Register(User obj)
    {
        if (string.IsNullOrWhiteSpace(obj.Email) || string.IsNullOrWhiteSpace(obj.Password) || string.IsNullOrWhiteSpace(obj.Surname) || string.IsNullOrWhiteSpace(obj.GivenName))
            return BadRequest(new { success=false, message="Email, mật khẩu, họ và tên là bắt buộc." });
        obj.Role=Role.Member;
        try
        {
            var result=await Provider.User.RegisterAsync(obj,_email);
            return result switch { 1 => Ok(new { success=true, message="Đăng ký thành công. OTP đã gửi đến Email." }), -1 => Conflict(new {success=false,message="Email đã được sử dụng."}), -2 => BadRequest(new {success=false,message="Thiếu thông tin."}), -3 => BadRequest(new {success=false,message="Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte."}), _ => BadRequest(new {success=false,message="Đăng ký thất bại."}) };
        } catch(InvalidOperationException ex) { return StatusCode(503,new {success=false,message=ex.Message}); }
          catch(Exception) { return StatusCode(500,new {success=false,message="Không gửi được email OTP. Kiểm tra SMTP."}); }
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail(VerifyOtpModel model)
    {
        if(string.IsNullOrWhiteSpace(model.Email)||string.IsNullOrWhiteSpace(model.Otp)) return BadRequest(new {success=false,message="Email và OTP bắt buộc."});
        var result=await Provider.User.VerifyEmailAsync(model.Email,model.Otp,_configuration);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("resend-otp")]
    public async Task<IActionResult> ResendOtp(OtpRequestModel model)
    {
        if(string.IsNullOrWhiteSpace(model.Email)) return BadRequest(new {message="Email bắt buộc."});
        try
        {
            var r = await Provider.User.ResendOtpAsync(model.Email, "VerifyEmail", _email);
            if (r == 1) return Ok(new { success = true, message = "OTP đã được gửi." });
            if (r == -2) return StatusCode(429, new { success = false, message = "Vui lòng chờ 60 giây trước khi gửi lại." });
            return BadRequest(new { success = false, message = "Không thể gửi OTP cho email này." });
        }
        catch(InvalidOperationException ex){return StatusCode(503,new {message=ex.Message});}
    }

    [HttpPost("login")]
    public IActionResult Login(LoginModel obj) => Ok(Provider.User.Login(obj,_configuration));


    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(OtpRequestModel model)
    {
        if(string.IsNullOrWhiteSpace(model.Email)) return BadRequest(new {message="Email bắt buộc."});
        try
        {
            var r = await Provider.User.ForgotPasswordAsync(model.Email, _email);
            if (r == -2) return StatusCode(429, new { success = false, message = "Vui lòng chờ 60 giây trước khi gửi lại OTP." });
            return Ok(new { success = true, message = "Nếu email tồn tại và đã xác minh, OTP sẽ được gửi." });
        }
        catch(InvalidOperationException ex){return StatusCode(503,new {message=ex.Message});}
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordModel model)
    {
        var r=await Provider.User.ResetPasswordAsync(model);
        return r==1?Ok(new {success=true,message="Đặt lại mật khẩu thành công."}):r==-3?BadRequest(new {success=false,message="Mật khẩu tối thiểu 8 ký tự."}):BadRequest(new {success=false,message="OTP không hợp lệ, hết hạn hoặc yêu cầu mới."});
    }
}
