
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : BaseController
{
    [HttpGet]
    public IEnumerable<Payment> GetPayments()
    {
        return Provider.Payment.GetPayments();
    }

    [HttpGet("{id}")]
    public Payment? GetPayment(short id)
    {
        return Provider.Payment.GetPayment(id);
    }

    [HttpGet("Order/{orderId}")]
    public IEnumerable<Payment> GetByOrder(short orderId)
    {
        return Provider.Payment.GetByOrder(orderId);
    }

    [HttpGet("Transaction/{transactionId}")]
    public Payment? GetByTransaction(string transactionId)
    {
        return Provider.Payment.GetByTransaction(transactionId);
    }

    [HttpPost]
    public Payment? Add(Payment obj)
    {
        return Provider.Payment.Add(obj);
    }

    [HttpPut]
    public int Edit(Payment obj)
    {
        return Provider.Payment.Edit(obj);
    }

    [HttpPut("Status/{id}")]
    public int UpdateStatus(short id, string status)
    {
        return Provider.Payment.UpdateStatus(id, status);
    }

    [HttpPut("Confirm/{id}")]
    public IActionResult ConfirmPayment(
        short id,
        [FromQuery] string transactionId)
    {
        // 1. Kiểm tra mã giao dịch
        if (string.IsNullOrWhiteSpace(transactionId))
        {
            return BadRequest(new
            {
                success = false,
                message = "Mã giao dịch không được để trống."
            });
        }

        // 2. Kiểm tra Payment
        var payment = Provider.Payment.GetPayment(id);

        if (payment == null)
        {
            return NotFound(new
            {
                success = false,
                message = "Không tìm thấy thông tin thanh toán."
            });
        }

        if (payment.Status != "PENDING")
        {
            return Conflict(new
            {
                success = false,
                message = "Payment không ở trạng thái PENDING."
            });
        }

        var tickets = Provider.Payment.ConfirmPayment(id, transactionId).ToList();

        // 5. Trả kết quả
        return Ok(new
        {
            success = true,
            message = "Xác nhận thanh toán thành công.",
            paymentId = id,
            orderId = payment.OrderId,
            tickets = tickets
        });
    }


    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Payment.Delete(id);
    }
}
