using cinema_backend.API.Models;
using cinema_backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace cinema_backend.API.Controller;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public sealed class IoTController : BaseController
{
    private readonly RoomLightMqttService mqtt;
    public IoTController(RoomLightMqttService mqtt) => this.mqtt = mqtt;

    [HttpGet("rooms")]
    public IActionResult GetRooms()
    {
        var rooms = Provider.Room.GetRooms().Select(room => new
        {
            room.RoomId,
            room.RoomName,
            room.NodeId,
            LightState = mqtt.GetState(room.RoomId)
        });
        return Ok(new { connected = mqtt.IsConnected, rooms });
    }

    [HttpPost("rooms/{roomId:int}/light")]
    public async Task<IActionResult> SetLight(short roomId, [FromBody] LightCommand command, CancellationToken cancellationToken)
    {
        if (!Provider.Room.GetRooms().Any(room => room.RoomId == roomId)) return NotFound(new { message = "Không tìm thấy phòng chiếu." });
        var state = command.State?.Trim().ToUpperInvariant();
        if (state is not ("ON" or "OFF")) return BadRequest(new { message = "State chỉ nhận ON hoặc OFF." });
        try
        {
            await mqtt.SetStateAsync(roomId, state, cancellationToken);
            return Accepted(new { success = true, roomId, requestedState = state, message = "Đã gửi lệnh đến MQTT. Trạng thái sẽ cập nhật khi thiết bị phản hồi." });
        }
        catch (InvalidOperationException ex) { return StatusCode(503, new { message = ex.Message }); }
    }

    public sealed class LightCommand { public string? State { get; set; } }
}
