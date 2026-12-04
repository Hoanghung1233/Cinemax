using System.Security.Claims;
using cinema_backend.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace cinema_backend.API.Controller;
[ApiController, Route("api/[controller]"), Authorize(Roles="Admin")]
public class AdminController : BaseController
{
    [HttpGet("users")] public IActionResult Users()=>Ok(Provider.User.GetUsers().Select(u=>new {u.UserId,u.Email,u.Phone,u.Surname,u.GivenName,Role=u.Role.ToString(),u.CreatedAt,u.UpdatedAt,u.IsEmailVerified}));
    [HttpGet("users/{id}")] public IActionResult UserDetail(string id){var u=Provider.User.GetUserById(id);return u==null?NotFound():Ok(new {u.UserId,u.Email,u.Phone,u.Surname,u.GivenName,Role=u.Role.ToString(),u.CreatedAt,u.UpdatedAt,u.IsEmailVerified});}
    [HttpPut("update-role")] public IActionResult UpdateRole(UpdateRoleModel model){if(string.IsNullOrWhiteSpace(model.UserId)||string.IsNullOrWhiteSpace(model.Role)||!Enum.GetNames<Role>().Any(n=>string.Equals(n,model.Role,StringComparison.OrdinalIgnoreCase))||!Enum.TryParse<Role>(model.Role,true,out var role))return BadRequest(new {message="UserId hoặc Role không hợp lệ."}); var adminId=User.FindFirstValue(ClaimTypes.NameIdentifier); if(model.UserId==adminId)return BadRequest(new {message="Không thể tự đổi Role của mình."}); if(Provider.User.GetUserById(model.UserId)==null)return NotFound(); return Provider.User.UpdateRole(model.UserId,role)>0?Ok(new {success=true,message="Role đã cập nhật."}):BadRequest();}
}
