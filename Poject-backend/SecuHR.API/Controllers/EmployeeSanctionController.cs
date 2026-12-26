using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeSanctionController : BaseApiController
     {
          private readonly IEmployeeSanctionService _employeeSanctionService;

          public EmployeeSanctionController(IEmployeeSanctionService employeeSanctionService)
          {
               _employeeSanctionService = employeeSanctionService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string filter = "") =>
               ApiResponse(await _employeeSanctionService.GetAllAsync(page, pageSize, search, filter));

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeSanctionService.GetSanctionsForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _employeeSanctionService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeSanctionDto createDto)
          {
               try
               {
                    var result = await _employeeSanctionService.CreateAsync(createDto);
                    return ApiCreated(result, "Sanction ajoutée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeSanctionDto updateDto)
          {
               try
               {
                    var result = await _employeeSanctionService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Sanction mise à jour avec succès");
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
                    var result = await _employeeSanctionService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Sanction supprimée avec succès");
                    return ApiNotFound("Sanction non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
