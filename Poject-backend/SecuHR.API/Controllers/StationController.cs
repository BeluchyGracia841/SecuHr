using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using Microsoft.EntityFrameworkCore;
using SecurHR.Data;
using System.Linq;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.StationRead)]
     public class StationController : BaseApiController
     {
          private readonly IStationService _stationService;

          public StationController(IStationService stationService)
          {
               _stationService = stationService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _stationService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{code}")]
          public async Task<IActionResult> GetByCode(string code)
          {
               try
               {
                    var result = await _stationService.GetStationByCodeAsync(code);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("status/{status}")]
          public async Task<IActionResult> GetByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _stationService.GetStationsByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("branch/{branchId}")]
          public async Task<IActionResult> GetByBranch(int branchId, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _stationService.GetStationsByBranchAsync(branchId, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{code}/employee-count")]
          public async Task<IActionResult> GetEmployeeCount(string code)
          {
               var result = await _stationService.GetEmployeeCountAtStationAsync(code);
               return ApiResponse(result);
          }

          /// <summary>Employés actuellement affectés à ce poste.</summary>
          [HttpGet("{code}/employees")]
          public async Task<IActionResult> GetEmployees(string code, [FromServices] SecurHRDbContext db) =>
               ApiResponse(await db.EmployeeAssignments.AsNoTracking()
                    .Where(a => a.StationCode == code && a.AssStatus == "Actif")
                    .OrderBy(a => a.Employee.EmpLastname)
                    .Select(a => new
                    {
                         a.AssCode,
                         a.EmpCode,
                         EmployeeName = a.Employee.EmpLastname + ", " + a.Employee.EmpFirstname
                    })
                    .ToListAsync());

          [HttpPost]
          [Authorize(Roles = AccessRoles.StationWrite)]
          public async Task<IActionResult> Create([FromBody] CreateStationDto createDto)
          {
               try
               {
                    var result = await _stationService.CreateAsync(createDto);
                    return ApiCreated(result, "Poste de travail créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{code}")]
          [Authorize(Roles = AccessRoles.StationWrite)]
          public async Task<IActionResult> Update(string code, [FromBody] UpdateStationDto updateDto)
          {
               try
               {
                    var result = await _stationService.UpdateAsync(code, updateDto);
                    return ApiResponse(result, "Poste de travail mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{code}/status")]
          [Authorize(Roles = AccessRoles.StationWrite)]
          public async Task<IActionResult> UpdateStatus(string code, [FromBody] UpdateStationStatusDto statusDto)
          {
               try
               {
                    var result = await _stationService.UpdateStationStatusAsync(code, statusDto.Status);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Poste de travail non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{code}/assign/{empCode}")]
          [Authorize(Roles = AccessRoles.StationWrite)]
          public async Task<IActionResult> AssignEmployee(string code, string empCode)
          {
               try
               {
                    var result = await _stationService.AssignEmployeeToStationAsync(empCode, code);
                    if (result)
                         return ApiNoContent("Employé affecté avec succès");
                    return ApiNotFound("Poste de travail ou employé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{code}/assign/{empCode}")]
          [Authorize(Roles = AccessRoles.StationWrite)]
          public async Task<IActionResult> RemoveEmployee(string code, string empCode)
          {
               try
               {
                    var result = await _stationService.RemoveEmployeeFromStationAsync(empCode, code);
                    if (result)
                         return ApiNoContent("Employé retiré avec succès");
                    return ApiNotFound("Poste de travail ou employé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{code}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string code)
          {
               try
               {
                    var result = await _stationService.DeleteAsync(code);
                    if (result)
                         return ApiNoContent("Poste de travail supprimé avec succès");
                    return ApiNotFound("Poste de travail non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class UpdateStationStatusDto
     {
          public string Status { get; set; }
     }
}
