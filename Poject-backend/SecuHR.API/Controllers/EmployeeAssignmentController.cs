using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeAssignmentController : BaseApiController
     {
          private readonly IEmployeeAssignmentService _employeeAssignmentService;

          public EmployeeAssignmentController(IEmployeeAssignmentService employeeAssignmentService)
          {
               _employeeAssignmentService = employeeAssignmentService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string filter = "") =>
               ApiResponse(await _employeeAssignmentService.GetAllAsync(page, pageSize, search, filter));

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeAssignmentService.GetAssignmentsForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("employee/{empCode}/current")]
          public async Task<IActionResult> GetCurrentForEmployee(string empCode)
          {
               try
               {
                    var result = await _employeeAssignmentService.GetCurrentAssignmentForEmployeeAsync(empCode);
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
                    var result = await _employeeAssignmentService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeAssignmentDto createDto)
          {
               try
               {
                    var result = await _employeeAssignmentService.CreateAsync(createDto);
                    return ApiCreated(result, "Affectation ajoutée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeAssignmentDto updateDto)
          {
               try
               {
                    var result = await _employeeAssignmentService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Affectation mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/end")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> EndAssignment(int id)
          {
               try
               {
                    var result = await _employeeAssignmentService.EndAssignmentAsync(id);
                    if (result)
                         return ApiNoContent("Affectation terminée avec succès");
                    return ApiNotFound("Affectation non trouvée");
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
                    var result = await _employeeAssignmentService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Affectation supprimée avec succès");
                    return ApiNotFound("Affectation non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
