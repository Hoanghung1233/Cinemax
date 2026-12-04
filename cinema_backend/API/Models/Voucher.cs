
namespace cinema_backend.API.Models;

public class Voucher
{
    public short VoucherId { get; set; }
    public string Code { get; set; } = string.Empty;
    public decimal? DiscountPercent { get; set; }
    public decimal? DiscountAmount { get; set; }
    public decimal? MinOrderVal { get; set; }
    public DateTime? ExpiredAt { get; set; }
}
