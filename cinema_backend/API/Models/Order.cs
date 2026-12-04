namespace cinema_backend.API.Models;

public class Order
{
    public short OrderId { get; set; }
    public string? UserId { get; set; }
    public string? UserName { get; set; } = string.Empty;
    public short? VoucherId { get; set; }
    public decimal TotalAmount { get; set; }
    public string? PaymentMethod { get; set; }
    public string? Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public short? PaymentId { get; set; }
    public string? Provider { get; set; }
    public string? ProviderTransactionId { get; set; }
    public string? PaymentStatus { get; set; }
    public decimal? PaymentAmount { get; set; }

}