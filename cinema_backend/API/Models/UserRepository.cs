
using System.Data;
using cinema_backend.Services;
using Dapper;

namespace cinema_backend.API.Models;

public class UserRepository : BaseRepository
{
    // Model nội bộ lưu thông tin OTP, thay cho dynamic
    private sealed class EmailOtpRecord
    {
        public int OtpId { get; set; }
        public string CodeHash { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
        public int Attempts { get; set; }
    }

    public UserRepository(IDbConnection connection) : base(connection) { }

    private static string NewOtp() =>
        Random.Shared.Next(0, 1_000_000).ToString("D6");

    private static string HashOtp(string code) =>
        BCrypt.Net.BCrypt.HashPassword(code);

    public User? GetUserByEmail(string email) =>
        connection.QuerySingleOrDefault<User>(
            "SELECT * FROM dbo.Users WHERE Email=@Email",
            new { Email = email.Trim() });

    public User? GetUserById(string id) =>
        connection.QuerySingleOrDefault<User>(
            "SELECT * FROM dbo.Users WHERE UserId=@UserId",
            new { UserId = id });

    public IEnumerable<User> GetUsers() =>
        connection.Query<User>(
            @"SELECT UserId,Email,Phone,Surname,GivenName,Role,
                     CreatedAt,UpdatedAt,IsEmailVerified
              FROM dbo.Users
              ORDER BY CreatedAt DESC");

    public async Task<int> RegisterAsync(User obj, EmailService emailService)
    {
        var email = (obj.Email ?? "").Trim();

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(obj.Password) ||
            string.IsNullOrWhiteSpace(obj.GivenName) ||
            string.IsNullOrWhiteSpace(obj.Surname))
            return -2;

        if (!System.Net.Mail.MailAddress.TryCreate(email, out var parsedEmail) ||
            !string.Equals(parsedEmail.Address, email,
                StringComparison.OrdinalIgnoreCase))
            return -2;

        if (obj.Password.Length < 8 ||
            System.Text.Encoding.UTF8.GetByteCount(obj.Password) > 72)
            return -3;

        if (GetUserByEmail(email) != null)
            return -1;

        var otp = NewOtp();
        var id = Guid.NewGuid().ToString("N");
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(obj.Password);
        var otpHash = HashOtp(otp);
        var role = Role.Member;

        var openedHere = connection.State != ConnectionState.Open;

        if (openedHere)
            connection.Open();

        using var tx = connection.BeginTransaction();

        try
        {
            await connection.ExecuteAsync(
                @"INSERT INTO dbo.Users
                  (UserId,Email,Phone,Password,Surname,GivenName,Role,
                   IsEmailVerified,CreatedAt)
                  VALUES
                  (@UserId,@Email,@Phone,@Password,@Surname,@GivenName,
                   @Role,0,SYSDATETIME())",
                new
                {
                    UserId = id,
                    Email = email,
                    Phone = obj.Phone,
                    Password = hashedPassword,
                    Surname = obj.Surname.Trim(),
                    GivenName = obj.GivenName.Trim(),
                    Role = role.ToString()
                }, tx);

            await connection.ExecuteAsync(
                @"INSERT INTO dbo.EmailOtp
                  (UserId,Email,CodeHash,Purpose,ExpiresAt,IsUsed,Attempts,CreatedAt)
                  VALUES
                  (@UserId,@Email,@CodeHash,'VerifyEmail',
                   DATEADD(MINUTE,5,SYSDATETIME()),0,0,SYSDATETIME())",
                new
                {
                    UserId = id,
                    Email = email,
                    CodeHash = otpHash
                }, tx);

            tx.Commit();
        }
        catch
        {
            tx.Rollback();
            throw;
        }
        finally
        {
            if (openedHere)
                connection.Close();
        }

        await emailService.SendOtpAsync(email, otp, "VerifyEmail");

        return 1;
    }

    public async Task<LoginResult> VerifyEmailAsync(
        string email,
        string otp,
        IConfiguration configuration)
    {
        var user = GetUserByEmail(email);

        if (user == null)
            return new LoginResult
            {
                Success = false,
                Message = "Không tìm thấy tài khoản."
            };

        if (user.IsEmailVerified)
            return MakeLoginResult(
                user, configuration, "Email đã được xác minh.");

        var record = connection.QuerySingleOrDefault<EmailOtpRecord>(
            @"SELECT TOP 1 OtpId,CodeHash,ExpiresAt,Attempts
              FROM dbo.EmailOtp
              WHERE UserId=@UserId
                AND Purpose='VerifyEmail'
                AND IsUsed=0
              ORDER BY CreatedAt DESC",
            new { user.UserId });

        if (record == null ||
            record.ExpiresAt <= DateTime.Now ||
            record.Attempts >= 5 ||
            !BCrypt.Net.BCrypt.Verify(otp, record.CodeHash))
        {
            if (record != null)
            {
                connection.Execute(
                    "UPDATE dbo.EmailOtp SET Attempts=Attempts+1 WHERE OtpId=@OtpId",
                    new { record.OtpId });
            }

            return new LoginResult
            {
                Success = false,
                Message = "OTP không hợp lệ hoặc đã hết hạn."
            };
        }

        var openedHere = connection.State != ConnectionState.Open;

        if (openedHere)
            connection.Open();

        using var tx = connection.BeginTransaction();

        try
        {
            await connection.ExecuteAsync(
                "UPDATE dbo.EmailOtp SET IsUsed=1 WHERE OtpId=@OtpId",
                new { record.OtpId }, tx);

            await connection.ExecuteAsync(
                "UPDATE dbo.Users SET IsEmailVerified=1 WHERE UserId=@UserId",
                new { user.UserId }, tx);

            tx.Commit();
        }
        catch
        {
            tx.Rollback();
            throw;
        }
        finally
        {
            if (openedHere)
                connection.Close();
        }

        user.IsEmailVerified = true;

        return MakeLoginResult(
            user, configuration, "Xác minh email thành công.");
    }

    public LoginResult Login(LoginModel obj, IConfiguration configuration)
    {
        if (obj == null ||
            string.IsNullOrWhiteSpace(obj.Email) ||
            string.IsNullOrWhiteSpace(obj.Password))
        {
            return new LoginResult
            {
                Success = false,
                Message = "Email và mật khẩu không được để trống."
            };
        }

        var user = GetUserByEmail(obj.Email.Trim());

        if (user == null ||
            string.IsNullOrWhiteSpace(user.Password) ||
            !BCrypt.Net.BCrypt.Verify(obj.Password, user.Password))
        {
            return new LoginResult
            {
                Success = false,
                Message = "Email hoặc mật khẩu không chính xác."
            };
        }

        if (!user.IsEmailVerified)
        {
            return new LoginResult
            {
                Success = false,
                Message = "Email chưa được xác minh OTP."
            };
        }

        return MakeLoginResult(
            user, configuration, "Đăng nhập thành công.");
    }

    private static LoginResult MakeLoginResult(
        User user,
        IConfiguration configuration,
        string message) => new()
        {
            Success = true,
            Message = message,
            Token = Helper.GenerateToken(user, configuration),
            UserId = user.UserId
        };

    public async Task<int> ResendOtpAsync(
        string email,
        string purpose,
        EmailService emailService)
    {
        var user = GetUserByEmail(email);

        if (user == null)
            return 0;

        if (purpose == "VerifyEmail" && user.IsEmailVerified)
            return 0;

        var last = connection.QuerySingleOrDefault<DateTime?>(
            @"SELECT MAX(CreatedAt)
              FROM dbo.EmailOtp
              WHERE UserId=@UserId AND Purpose=@Purpose",
            new { user.UserId, Purpose = purpose });

        if (last.HasValue && last.Value.AddSeconds(60) > DateTime.Now)
            return -2;

        var code = NewOtp();

        connection.Execute(
            @"UPDATE dbo.EmailOtp
              SET IsUsed=1
              WHERE UserId=@UserId AND Purpose=@Purpose AND IsUsed=0",
            new { user.UserId, Purpose = purpose });

        connection.Execute(
            @"INSERT INTO dbo.EmailOtp
              (UserId,Email,CodeHash,Purpose,ExpiresAt,IsUsed,Attempts,CreatedAt)
              VALUES
              (@UserId,@Email,@CodeHash,@Purpose,
               DATEADD(MINUTE,5,SYSDATETIME()),0,0,SYSDATETIME())",
            new
            {
                user.UserId,
                Email = user.Email,
                CodeHash = HashOtp(code),
                Purpose = purpose
            });

        await emailService.SendOtpAsync(user.Email!, code, purpose);

        return 1;
    }

    public async Task<int> ForgotPasswordAsync(
        string email,
        EmailService emailService)
    {
        var user = GetUserByEmail(email);

        if (user == null || !user.IsEmailVerified)
            return 0;

        return await ResendOtpAsync(
            email, "ResetPassword", emailService);
    }

    public async Task<int> ResetPasswordAsync(ResetPasswordModel model)
    {
        var user = GetUserByEmail(model.Email ?? "");

        if (user == null ||
            string.IsNullOrWhiteSpace(model.Otp) ||
            string.IsNullOrWhiteSpace(model.NewPassword))
            return 0;

        if (model.NewPassword.Length < 8 ||
            System.Text.Encoding.UTF8.GetByteCount(model.NewPassword) > 72)
            return -3;

        var record = connection.QuerySingleOrDefault<EmailOtpRecord>(
            @"SELECT TOP 1 OtpId,CodeHash,ExpiresAt,Attempts
              FROM dbo.EmailOtp
              WHERE UserId=@UserId
                AND Purpose='ResetPassword'
                AND IsUsed=0
              ORDER BY CreatedAt DESC",
            new { user.UserId });

        if (record == null ||
            record.ExpiresAt <= DateTime.Now ||
            record.Attempts >= 5 ||
            !BCrypt.Net.BCrypt.Verify(model.Otp, record.CodeHash))
        {
            if (record != null)
            {
                connection.Execute(
                    "UPDATE dbo.EmailOtp SET Attempts=Attempts+1 WHERE OtpId=@OtpId",
                    new { record.OtpId });
            }

            return -1;
        }

        var openedHere = connection.State != ConnectionState.Open;

        if (openedHere)
            connection.Open();

        using var tx = connection.BeginTransaction();

        try
        {
            await connection.ExecuteAsync(
                "UPDATE dbo.EmailOtp SET IsUsed=1 WHERE OtpId=@OtpId",
                new { record.OtpId }, tx);

            await connection.ExecuteAsync(
                @"UPDATE dbo.Users
                  SET Password=@Password,UpdatedAt=SYSDATETIME()
                  WHERE UserId=@UserId",
                new
                {
                    Password = BCrypt.Net.BCrypt.HashPassword(model.NewPassword),
                    user.UserId
                }, tx);

            tx.Commit();
        }
        catch
        {
            tx.Rollback();
            throw;
        }
        finally
        {
            if (openedHere)
                connection.Close();
        }

        return 1;
    }

    public int UpdateProfile(string userId, UpdateProfileModel model) =>
        connection.Execute(
            @"UPDATE dbo.Users
              SET Surname=@Surname,
                  GivenName=@GivenName,
                  Phone=@Phone,
                  UpdatedAt=SYSDATETIME()
              WHERE UserId=@UserId",
            new
            {
                UserId = userId,
                Surname = model.Surname?.Trim(),
                GivenName = model.GivenName?.Trim(),
                Phone = model.Phone?.Trim()
            });

    public int UpdateRole(string userId, Role role) =>
        connection.Execute(
            @"UPDATE dbo.Users
              SET Role=@Role,UpdatedAt=SYSDATETIME()
              WHERE UserId=@UserId",
            new
            {
                UserId = userId,
                Role = role.ToString()
            });
}
