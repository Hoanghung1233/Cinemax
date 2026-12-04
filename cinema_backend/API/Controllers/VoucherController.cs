
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class VoucherController : BaseController
{
    [HttpGet]
    public IEnumerable<Voucher> GetVouchers()
    {
        return Provider.Voucher.GetVouchers();
    }

    [HttpGet("{id}")]
    public Voucher? GetVoucher(short id)
    {
        return Provider.Voucher.GetVoucher(id);
    }

    [HttpGet("Code/{code}")]
    public Voucher? GetByCode(string code)
    {
        return Provider.Voucher.GetByCode(code);
    }

    [HttpPost]
    public int Add(Voucher obj)
    {
        return Provider.Voucher.Add(obj);
    }

    [HttpPut]
    public int Edit(Voucher obj)
    {
        return Provider.Voucher.Edit(obj);
    }

    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Voucher.Delete(id);
    }

    [HttpGet("Check")]
    public Voucher? CheckVoucher(string code, decimal total)
    {
        return Provider.Voucher.CheckVoucher(code, total);
    }

    [HttpGet("Discount")]
    public decimal CalculateDiscount(string code, decimal total)
    {
        Voucher? obj = Provider.Voucher.CheckVoucher(code, total);

        if (obj == null)
            return 0;

        return Provider.Voucher.CalculateDiscount(obj, total);
    }
}
