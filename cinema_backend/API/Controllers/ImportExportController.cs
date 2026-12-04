using System.Data;
using System.Globalization;
using System.Text;
using Dapper;
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using cinema_backend.API.Models.Dashboard;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public sealed class ImportExportController : ControllerBase
{
    private readonly IConfiguration configuration;
    private readonly SiteProvider provider;

    public ImportExportController(IConfiguration configuration, SiteProvider provider)
    {
        this.configuration = configuration;
        this.provider = provider;
    }

    [HttpPost("movies")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> ImportMovies(IFormFile file, CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "Vui lòng chọn file CSV." });
        if (file.Length > 10 * 1024 * 1024) return BadRequest(new { message = "File CSV không được vượt quá 10MB." });
        List<CsvRow> rows;
        try { rows = await Csv.ReadAsync(file, cancellationToken, "Title", "DurationMin"); }
        catch (Exception ex) { return BadRequest(new { message = ex.Message }); }
        var errors = new List<string>();
        var valid = new List<MovieCsvRow>();
        for (var i = 0; i < rows.Count; i++)
        {
            var row = rows[i]; var line = i + 2;
            var title = row.Get("Title");
            if (string.IsNullOrWhiteSpace(title)) { errors.Add($"Dòng {line}: Title không được để trống."); continue; }
            if (!int.TryParse(row.Get("DurationMin"), NumberStyles.Integer, CultureInfo.InvariantCulture, out var duration) || duration <= 0)
            { errors.Add($"Dòng {line}: DurationMin phải là số nguyên lớn hơn 0."); continue; }
            DateTime? releaseDate = null;
            var dateText = row.Get("ReleaseDate");
            if (!string.IsNullOrWhiteSpace(dateText))
            {
                if (!DateTime.TryParseExact(dateText, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsed))
                { errors.Add($"Dòng {line}: ReleaseDate không đúng định dạng yyyy-MM-dd."); continue; }
                releaseDate = parsed.Date;
            }
            valid.Add(new MovieCsvRow(title.Trim(), duration, NullIfEmpty(row.Get("AgeRating")), releaseDate,
                NullIfEmpty(row.Get("PosterUrl")), NullIfEmpty(row.Get("BannerUrl")), NullIfEmpty(row.Get("Description"))));
        }
        if (errors.Count > 0) return BadRequest(new { message = "File có dữ liệu không hợp lệ. Chưa có dữ liệu nào được nhập.", errors });
        if (valid.Count == 0) return BadRequest(new { message = "File không có dòng dữ liệu hợp lệ." });

        await using var connection = new SqlConnection(configuration.GetConnectionString("CinemaDb"));
        await connection.OpenAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        try
        {
            var titleGroups = valid.GroupBy(x => x.Title, StringComparer.OrdinalIgnoreCase).Where(g => g.Count() > 1);
            foreach (var group in titleGroups) errors.Add($"File CSV bị trùng tên phim: {group.Key}.");
            var titles = valid.Select(x => x.Title).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
            var existingTitles = await connection.QueryAsync<string>(new CommandDefinition("SELECT Title FROM dbo.Movie WHERE Title IN @Titles", new { Titles = titles }, transaction));
            var existingTitleSet = existingTitles.ToHashSet(StringComparer.OrdinalIgnoreCase);
            foreach (var movie in valid)
                if (existingTitleSet.Contains(movie.Title)) errors.Add($"Phim '{movie.Title}' đã tồn tại trong hệ thống.");
            if (errors.Count > 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return BadRequest(new { message = "Tên phim bị trùng. Chưa có dữ liệu nào được nhập.", errors });
            }
            foreach (var movie in valid)
            {
                var status = movie.ReleaseDate == null ? null : movie.ReleaseDate.Value.Date > DateTime.Today ? "Phim Sắp Chiếu" : "Phim Đang Chiếu";
                await connection.ExecuteAsync(new CommandDefinition(@"INSERT INTO dbo.Movie(Title,DurationMin,AgeRating,ReleaseDate,PosterUrl,BannerUrl,Description,status)
                    VALUES(@Title,@DurationMin,@AgeRating,@ReleaseDate,@PosterUrl,@BannerUrl,@Description,@Status)",
                    new { movie.Title, movie.DurationMin, movie.AgeRating, movie.ReleaseDate, movie.PosterUrl, movie.BannerUrl, movie.Description, Status = status }, transaction));
            }
            await transaction.CommitAsync(cancellationToken);
            return Ok(new { success = true, imported = valid.Count, message = $"Đã nhập {valid.Count} phim." });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return BadRequest(new { message = "Nhập phim thất bại; giao dịch đã được hoàn tác.", detail = ex.Message });
        }
    }

    [HttpPost("seats")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> ImportSeats(IFormFile file, CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "Vui lòng chọn file CSV." });
        if (file.Length > 10 * 1024 * 1024) return BadRequest(new { message = "File CSV không được vượt quá 10MB." });
        List<CsvRow> rows;
        try { rows = await Csv.ReadAsync(file, cancellationToken, "RoomId", "SeatRow", "SeatNumber"); }
        catch (Exception ex) { return BadRequest(new { message = ex.Message }); }
        var errors = new List<string>();
        var valid = new List<SeatCsvRow>();
        for (var i = 0; i < rows.Count; i++)
        {
            var row = rows[i]; var line = i + 2;
            if (!short.TryParse(row.Get("RoomId"), out var roomId) || roomId <= 0) { errors.Add($"Dòng {line}: RoomId phải là số nguyên dương."); continue; }
            var seatRow = row.Get("SeatRow").Trim();
            if (string.IsNullOrWhiteSpace(seatRow) || seatRow.Length > 5) { errors.Add($"Dòng {line}: SeatRow bắt buộc và tối đa 5 ký tự."); continue; }
            if (!int.TryParse(row.Get("SeatNumber"), NumberStyles.Integer, CultureInfo.InvariantCulture, out var seatNumber) || seatNumber <= 0)
            { errors.Add($"Dòng {line}: SeatNumber phải là số nguyên dương."); continue; }
            var seatType = string.IsNullOrWhiteSpace(row.Get("SeatType")) ? "STANDARD" : row.Get("SeatType").Trim().ToUpperInvariant();
            if (seatType is not ("STANDARD" or "VIP" or "COUPLE")) { errors.Add($"Dòng {line}: SeatType chỉ nhận STANDARD, VIP hoặc COUPLE."); continue; }
            valid.Add(new SeatCsvRow(roomId, seatRow, seatNumber, seatType, line));
        }
        if (errors.Count > 0) return BadRequest(new { message = "File có dữ liệu không hợp lệ. Chưa có dữ liệu nào được nhập.", errors });
        if (valid.Count == 0) return BadRequest(new { message = "File không có dòng dữ liệu hợp lệ." });

        await using var connection = new SqlConnection(configuration.GetConnectionString("CinemaDb"));
        await connection.OpenAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        try
        {
            var roomIds = valid.Select(x => x.RoomId).Distinct().ToArray();
            var existingRooms = (await connection.QueryAsync<short>(new CommandDefinition("SELECT RoomId FROM dbo.Room WHERE RoomId IN @Ids", new { Ids = roomIds }, transaction))).ToHashSet();
            foreach (var seat in valid)
                if (!existingRooms.Contains(seat.RoomId)) errors.Add($"Dòng {seat.Line}: Không tồn tại phòng có RoomId = {seat.RoomId}.");
            var duplicatesInFile = valid.GroupBy(x => $"{x.RoomId}|{x.SeatRow.ToUpperInvariant()}|{x.SeatNumber}").Where(g => g.Count() > 1);
            foreach (var group in duplicatesInFile) errors.Add($"File CSV bị trùng vị trí ghế: RoomId={group.First().RoomId}, {group.First().SeatRow}{group.First().SeatNumber}.");
            var duplicatesInDb = await connection.QueryAsync<ExistingSeat>(new CommandDefinition(
                "SELECT RoomId, SeatRow, SeatNumber FROM dbo.Seat WHERE RoomId IN @Ids", new { Ids = roomIds }, transaction));
            var existingPositions = duplicatesInDb.Select(x => $"{x.RoomId}|{x.SeatRow.ToUpperInvariant()}|{x.SeatNumber}").ToHashSet();
            foreach (var seat in valid)
                if (existingPositions.Contains($"{seat.RoomId}|{seat.SeatRow.ToUpperInvariant()}|{seat.SeatNumber}")) errors.Add($"Dòng {seat.Line}: Ghế {seat.SeatRow}{seat.SeatNumber} đã tồn tại trong phòng {seat.RoomId}.");
            if (errors.Count > 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return BadRequest(new { message = "Có lỗi hoặc ghế trùng. Chưa có dữ liệu nào được nhập.", errors });
            }
            foreach (var seat in valid)
                await connection.ExecuteAsync(new CommandDefinition("INSERT INTO dbo.Seat(RoomId,SeatRow,SeatNumber,SeatType) VALUES(@RoomId,@SeatRow,@SeatNumber,@SeatType)", seat, transaction));
            await transaction.CommitAsync(cancellationToken);
            return Ok(new { success = true, imported = valid.Count, message = $"Đã nhập {valid.Count} ghế." });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return BadRequest(new { message = "Nhập ghế thất bại; giao dịch đã được hoàn tác.", detail = ex.Message });
        }
    }

    [HttpGet("dashboard.csv")]
    public IActionResult ExportDashboard()
    {
        var data = provider.Dashboard.GetDashboard();
        var sb = new StringBuilder();
        sb.AppendLine("Loai,ChiTieu,Ngay,SoLuong,DoanhThu,MaDonHang,PhuongThucThanhToan,TrangThai,NgayDat");
        var o = data.Overview;
        sb.AppendLine(Csv.Line("TongQuan", "Tong so phim", "", o.TotalMovies, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Tong so rap", "", o.TotalTheaters, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Tong so phong", "", o.TotalRooms, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Tong so don hang", "", o.TotalOrders, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Tong so ve", "", o.TotalTickets, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Thanh toan thanh cong", "", o.SuccessfulPayments, "", "", "", "", ""));
        sb.AppendLine(Csv.Line("TongQuan", "Tong doanh thu", "", "", o.TotalRevenue, "", "", "", ""));
        foreach (var day in data.Revenues)
            sb.AppendLine(Csv.Line("DoanhThuNgay", "Doanh thu 7 ngay", day.RevenueDate.ToString("yyyy-MM-dd"), "", day.Revenue, "", "", "", ""));
        foreach (var order in data.RecentOrders)
            sb.AppendLine(Csv.Line("DonHangGanDay", "5 don hang moi nhat", "", "", order.TotalAmount, order.OrderId, order.PaymentMethod, order.Status, order.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss")));
        return File(Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray(), "text/csv; charset=utf-8", $"cinemax-dashboard-{DateTime.Now:yyyyMMdd-HHmmss}.csv");
    }

    private static string? NullIfEmpty(string value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private sealed record MovieCsvRow(string Title, int DurationMin, string? AgeRating, DateTime? ReleaseDate, string? PosterUrl, string? BannerUrl, string? Description);
    private sealed record ExistingSeat(short RoomId, string SeatRow, int SeatNumber);
    private sealed record SeatCsvRow(short RoomId, string SeatRow, int SeatNumber, string SeatType, int Line);
}

internal sealed class CsvRow(Dictionary<string, string> values)
{
    public string Get(string key) => values.TryGetValue(key, out var value) ? value : "";
}

internal static class Csv
{
    public static async Task<List<CsvRow>> ReadAsync(IFormFile file, CancellationToken cancellationToken, params string[] requiredHeaders)
    {
        using var reader = new StreamReader(file.OpenReadStream(), Encoding.UTF8, true);
        var text = await reader.ReadToEndAsync(cancellationToken);
        var records = Parse(text);
        if (records.Count == 0) throw new InvalidOperationException("File CSV đang trống.");
        var headers = records[0].Select(x => x.Trim().TrimStart('\uFEFF')).ToArray();
        var missing = requiredHeaders.Where(required => !headers.Contains(required, StringComparer.OrdinalIgnoreCase)).ToArray();
        if (missing.Length > 0) throw new InvalidOperationException($"Thiếu cột bắt buộc trong CSV: {string.Join(", ", missing)}.");
        var result = new List<CsvRow>();
        foreach (var cells in records.Skip(1))
        {
            if (cells.All(string.IsNullOrWhiteSpace)) continue;
            var map = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            for (var i = 0; i < headers.Length; i++) map[headers[i]] = i < cells.Count ? cells[i] : "";
            result.Add(new CsvRow(map));
        }
        return result;
    }

    private static List<List<string>> Parse(string text)
    {
        var rows = new List<List<string>>(); var row = new List<string>(); var cell = new StringBuilder(); var quoted = false;
        for (var i = 0; i < text.Length; i++)
        {
            var c = text[i];
            if (quoted)
            {
                if (c == '"' && i + 1 < text.Length && text[i + 1] == '"') { cell.Append('"'); i++; }
                else if (c == '"') quoted = false; else cell.Append(c);
            }
            else if (c == '"') quoted = true;
            else if (c == ',') { row.Add(cell.ToString()); cell.Clear(); }
            else if (c == '\n') { row.Add(cell.ToString().TrimEnd('\r')); rows.Add(row); row = new(); cell.Clear(); }
            else cell.Append(c);
        }
        if (quoted) throw new InvalidOperationException("CSV có dấu ngoặc kép chưa được đóng.");
        if (cell.Length > 0 || row.Count > 0) { row.Add(cell.ToString().TrimEnd('\r')); rows.Add(row); }
        return rows;
    }

    public static string Line(params object?[] values) => string.Join(",", values.Select(v => Escape(Convert.ToString(v, CultureInfo.InvariantCulture) ?? "")));
    private static string Escape(string value) => "\"" + value.Replace("\"", "\"\"") + "\"";
}
