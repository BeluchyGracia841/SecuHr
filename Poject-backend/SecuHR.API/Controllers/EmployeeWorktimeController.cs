using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Security;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeWorktimeController : BaseApiController
     {
          private readonly IEmployeeWorktimeService _service;

          public EmployeeWorktimeController(IEmployeeWorktimeService service) => _service = service;

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate,
               [FromQuery] string? empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
          {
               var from = startDate ?? new DateTime(2000, 1, 1);
               var to = endDate ?? new DateTime(2100, 1, 1);
               return ApiResponse(string.IsNullOrEmpty(empCode)
                    ? await _service.GetWorktimesForPeriodAsync(from, to, page, pageSize)
                    : await _service.GetWorktimesForEmployeeAsync(empCode, from, to, page, pageSize));
          }

          [HttpPost("generate")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> Generate([FromBody] GenerateWorktimeDto dto) => Attempt(async () =>
          {
               var count = await _service.GenerateWorktimeForPeriodAsync(dto.Date, dto.Date, dto.StationCode);
               return ApiCreated(count, $"Temps de travail généré pour {count} employé(s)");
          });

          /// <summary>Contrôles de présence de la dernière paie, tant qu'elle est en cours.</summary>
          [HttpGet("weeks")]
          public async Task<IActionResult> GetWeeks() => ApiResponse(await _service.GetReopenableWeeksAsync());

          [HttpPost("weeks/reopen")]
          [Authorize(Roles = AccessRoles.PayrollPost)]
          public Task<IActionResult> Reopen([FromBody] GenerateWorktimeDto dto) => Attempt(async () =>
               ApiResponse(await _service.ReopenWeekAsync(dto.Date), "Horaires de nouveau modifiables"));
     }

     public class GenerateWorktimeDto
     {
          [System.Text.Json.Serialization.JsonRequired]
          public DateTime Date { get; set; }
          public string? StationCode { get; set; }
     }
}
