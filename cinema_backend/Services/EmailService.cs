using System.Net;
using System.Net.Mail;

namespace cinema_backend.Services;

public class EmailService(IConfiguration config)
{
    public async Task SendOtpAsync(string to, string code, string purpose)
    {
        var address = config["Email:Address"];
        var password = config["Email:Password"];
        var host = config["Email:Host"] ?? "smtp.gmail.com";
        var port = int.TryParse(config["Email:Port"], out var p) ? p : 587;
        if (string.IsNullOrWhiteSpace(address) || string.IsNullOrWhiteSpace(password))
            throw new InvalidOperationException("SMTP email chưa được cấu hình. Thiết lập Email:Address và Email:Password.");
        using var message = new MailMessage(address, to)
        {
            Subject = purpose == "VerifyEmail" ? "CINEMAX - Xác minh email" : "CINEMAX - Đặt lại mật khẩu",
            Body = $"Mã OTP CINEMAX của bạn là: {code}\nMã hết hạn sau 5 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này.",
            IsBodyHtml = false
        };
        using var client = new SmtpClient(host, port)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(address, password)
        };
        await client.SendMailAsync(message);
    }
}
