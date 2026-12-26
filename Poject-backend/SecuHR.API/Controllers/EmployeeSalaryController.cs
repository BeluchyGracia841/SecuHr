using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeSalaryController : BaseApiController
     {
          private readonly IEmployeeSalaryService _employeeSalaryService;

          public EmployeeSalaryController(IEmployeeSalaryService employeeSalaryService)
          {
               _employeeSalaryService = employeeSalaryService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string filter = "") =>
               ApiResponse(await _employeeSalaryService.GetAllAsync(page, pageSize, search, filter));

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeSalaryService.GetSalaryHistoryForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("employee/{empCode}/current")]
          public async Task<IActionResult> GetCurrentForEmployee(string empCode)
          {
               try
               {
                    var result = await _employeeSalaryService.GetCurrentSalaryForEmployeeAsync(empCode);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _employeeSalaryService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeSalaryDto createDto)
          {
               try
               {
                    var result = await _employeeSalaryService.CreateAsync(createDto);
                    return ApiCreated(result, "Salaire ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeSalaryDto updateDto)
          {
               try
               {
                    var result = await _employeeSalaryService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Salaire mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(int id)
          {
               try
               {
                    var result = await _employeeSalaryService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Salaire supprimé avec succès");
                    return ApiNotFound("Salaire non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
