using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class LeaveController : BaseApiController
     {
          private readonly ILeaveService _leaveService;

          public LeaveController(ILeaveService leaveService)
          {
               _leaveService = leaveService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _leaveService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _leaveService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("name/{name}")]
          public async Task<IActionResult> GetByName(string name)
          {
               try
               {
                    var result = await _leaveService.GetLeaveByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateLeaveDto createDto)
          {
               try
               {
                    var result = await _leaveService.CreateAsync(createDto);
                    return ApiCreated(result, "Congé créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdateLeaveDto updateDto)
          {
               try
               {
                    var result = await _leaveService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Congé mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string id)
          {
               try
               {
                    var result = await _leaveService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Congé supprimé avec succès");
                    return ApiNotFound("Congé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
