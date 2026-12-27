using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using SecurHR.Core.Interfaces.Services;
using System;
using System.Threading.Tasks;
using static SecurHR.Core.Interfaces.Services.IEmployeeScheduleService;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeScheduleController : BaseApiController
     {
          private readonly IEmployeeScheduleService _employeeScheduleService;

          public EmployeeScheduleController(IEmployeeScheduleService employeeScheduleService)
          {
               _employeeScheduleService = employeeScheduleService;
          }

          [HttpGet("week")]
          public async Task<IActionResult> GetWeek([FromQuery, BindRequired] DateTime date, [FromQuery] string? station, [FromQuery] string? search) =>
               ApiResponse(await _employeeScheduleService.GetWeekAsync(date, station ?? "", search ?? ""));

          [HttpPut("week/{empCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> SaveWeek(string empCode, [FromQuery] DateTime date, [FromBody] List<ScheduleDayDto> days) => Attempt(async () =>
          {
               await _employeeScheduleService.SaveWeekAsync(empCode, date, days);
               return ApiResponse(true, "Horaire enregistré avec succès");
          });

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] DateTime startDate, [FromQuery] DateTime endDate, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
          {
               var result = await _employeeScheduleService.GetSchedulesForEmployeeAsync(empCode, startDate, endDate, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("employee/{empCode}/assign")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Assign(string empCode, [FromBody] AssignEmployeeScheduleDto assignDto)
          {
               try
               {
                    var result = await _employeeScheduleService.AssignScheduleToEmployeeAsync(empCode, assignDto.SchedName, assignDto.SchedDate);
                    if (result)
                         return ApiCreated(result, "Horaire assigné avec succès");
                    return ApiBadRequest("Impossible d'assigner l'horaire");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{scheduleCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int scheduleCode, [FromBody] CreateEmployeeScheduleDto updateDto)
          {
               try
               {
                    var result = await _employeeScheduleService.UpdateEmployeeScheduleAsync(scheduleCode, updateDto);
                    if (result)
                         return ApiResponse(result, "Horaire mis à jour avec succès");
                    return ApiNotFound("Horaire non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class AssignEmployeeScheduleDto
     {
          public string SchedName { get; set; }
          public DateTime SchedDate { get; set; }
     }
}
