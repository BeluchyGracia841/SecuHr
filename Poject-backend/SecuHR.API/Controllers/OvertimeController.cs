using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class OvertimeController : BaseApiController
     {
          private readonly IOvertimeService _overtimeService;

          public OvertimeController(IOvertimeService overtimeService)
          {
               _overtimeService = overtimeService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _overtimeService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _overtimeService.GetByIdAsync(id);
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
                    var result = await _overtimeService.GetOvertimeByAbrevAsync(abrev);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("schedule/{scheduleName}")]
          public async Task<IActionResult> GetBySchedule(string scheduleName, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _overtimeService.GetOvertimesByScheduleAsync(scheduleName, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{otAbrev}/hours")]
          public async Task<IActionResult> CalculateHours(string otAbrev, [FromQuery] int actualHours)
          {
               try
               {
                    var result = await _overtimeService.CalculateOvertimeHoursAsync(otAbrev, actualHours);
                    return ApiResponse(new { Hours = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{otAbrev}/pay")]
          public async Task<IActionResult> CalculatePay(string otAbrev, [FromQuery] decimal baseRate, [FromQuery] int hours)
          {
               try
               {
                    var result = await _overtimeService.CalculateOvertimePayAsync(otAbrev, baseRate, hours);
                    return ApiResponse(new { Pay = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateOvertimeDto createDto)
          {
               try
               {
                    var result = await _overtimeService.CreateAsync(createDto);
                    return ApiCreated(result, "Type d'heures supplémentaires créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdateOvertimeDto updateDto)
          {
               try
               {
                    var result = await _overtimeService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Type d'heures supplémentaires mis à jour avec succès");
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
                    var result = await _overtimeService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Type d'heures supplémentaires supprimé avec succès");
                    return ApiNotFound("Type d'heures supplémentaires non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
