
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
public class OrderController : BaseController
{
    [HttpGet]
    public IEnumerable<Order> GetOrders()
    {
        return Provider.Order.GetOrders();
    }

    [HttpGet("{id}")]
    public Order? GetOrder(short id)
    {
        return Provider.Order.GetOrders(id);
    }

    [HttpGet("User/{id}")]
    public IEnumerable<Order> GetByUser(string id)
    {
        return Provider.Order.GetByUser(id);
    }

    [HttpGet("Detail/{id}")]
    public IEnumerable<dynamic> GetOrderDetail(short id)
    {
        return Provider.Order.GetOrderDetail(id);
    }

    [HttpPost]
    public Order? Add(Order obj)
    {
        return Provider.Order.Add(obj);
    }

    [HttpPut]
    public int Edit(Order obj)
    {
        return Provider.Order.Edit(obj);
    }

    [HttpPut("UpdateStatus/{id}")]
    public int UpdateStatus(short id, [FromQuery] string status)
    {
        return Provider.Order.UpdateStatus(id, status);
    }

    [HttpPut("Cancel/{id}")]
    public int Cancel(short id)
    {
        return Provider.Order.Cancel(id);
    }

    [HttpDelete("{id}")]
    public int Delete(short id)
    {
        return Provider.Order.Delete(id);
    }
}
