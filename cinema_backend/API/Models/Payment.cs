
namespace cinema_backend.API.Models;

public class Payment
{
    public short PaymentId { get; set; }
    public short OrderId { get; set; }
    public string Provider { get; set; } = string.Empty;
    public string? ProviderTransactionId { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "PENDING";
    public DateTime CreatedAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public string? ResponsePayload { get; set; }
}
