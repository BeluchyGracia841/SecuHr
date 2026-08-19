using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize]
     public class EmployeeSanctionController : BaseApiController
     {
          private readonly IEmployeeSanctionService _employeeSanctionService;

          public EmployeeSanctionController(IEmployeeSanctionService employeeSanctionService)
          {
               _employeeSanctionService = employeeSanctionService;
          }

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
          [Authorize(Roles = "super_admin,admin")]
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
          [Authorize(Roles = "super_admin,admin")]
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
          [Authorize(Roles = "super_admin")]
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
