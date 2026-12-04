using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class ScheduleController : BaseApiController
     {
          private readonly IScheduleService _scheduleService;

          public ScheduleController(IScheduleService scheduleService)
          {
               _scheduleService = scheduleService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _scheduleService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _scheduleService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("abrev/{abrev}")]
          public async Task<IActionResult> GetByAbrev(string abrev)
          {
               try
               {
                    var result = await _scheduleService.GetScheduleByAbrevAsync(abrev);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("with-overtime")]
          public async Task<IActionResult> GetWithOvertime([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _scheduleService.GetSchedulesWithOvertimeAsync(page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{schedName}/in-use")]
          public async Task<IActionResult> IsInUse(string schedName)
          {
               var result = await _scheduleService.IsScheduleInUseAsync(schedName);
               return ApiResponse(new { InUse = result });
          }

          [HttpGet("{schedName}/regular-hours")]
          public async Task<IActionResult> CalculateRegularHours(string schedName, [FromQuery] int daysWorked)
          {
               try
               {
                    var result = await _scheduleService.CalculateRegularHoursAsync(schedName, daysWorked);
                    return ApiResponse(new { Hours = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateScheduleDto createDto)
          {
               try
               {
                    var result = await _scheduleService.CreateAsync(createDto);
                    return ApiCreated(result, "Horaire créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdateScheduleDto updateDto)
          {
               try
               {
                    var result = await _scheduleService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Horaire mis à jour avec succès");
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
                    var result = await _scheduleService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Horaire supprimé avec succès");
                    return ApiNotFound("Horaire non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
