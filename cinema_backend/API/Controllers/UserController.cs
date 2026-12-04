using System.Security.Claims;
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace cinema_backend.API.Controller;
[ApiController, Route("api/[controller]"), Authorize]
public class UserController : BaseController
{
    [HttpGet("profile")]
    public IActionResult Profile(){ var id=User.FindFirstValue(ClaimTypes.NameIdentifier); var user=Provider.User.GetUserById(id??""); if(user==null)return NotFound(); return Ok(new {user.UserId,user.Email,user.Phone,user.Surname,user.GivenName,Role=user.Role.ToString(),user.CreatedAt,user.UpdatedAt,user.IsEmailVerified}); }
    [HttpPut("profile")]
    public IActionResult Update(UpdateProfileModel model){ if(string.IsNullOrWhiteSpace(model.Surname)||string.IsNullOrWhiteSpace(model.GivenName))return BadRequest(new {message="Họ và tên bắt buộc."}); var id=User.FindFirstValue(ClaimTypes.NameIdentifier); return Provider.User.UpdateProfile(id??"",model)>0?Ok(new {success=true,message="Cập nhật thành công."}):NotFound(new {message="Không tìm thấy người dùng."}); }
}
