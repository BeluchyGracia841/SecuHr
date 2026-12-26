using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeLeaveController : BaseApiController
     {
          private readonly IEmployeeLeaveService _employeeLeaveService;

          public EmployeeLeaveController(IEmployeeLeaveService employeeLeaveService)
          {
               _employeeLeaveService = employeeLeaveService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string filter = "") =>
               ApiResponse(await _employeeLeaveService.GetAllAsync(page, pageSize, search, filter));

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeLeaveService.GetLeavesForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("employee/{empCode}/balance")]
          public async Task<IActionResult> GetBalanceForEmployee(string empCode)
          {
               var result = await _employeeLeaveService.GetLeaveBalanceForEmployeeAsync(empCode);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _employeeLeaveService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeLeaveDto createDto)
          {
               try
               {
                    var result = await _employeeLeaveService.CreateAsync(createDto);
                    return ApiCreated(result, "Demande de congé ajoutée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeLeaveDto updateDto)
          {
               try
               {
                    var result = await _employeeLeaveService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Congé mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/approve")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Approve(int id)
          {
               try
               {
                    var result = await _employeeLeaveService.ApproveLeaveAsync(id);
                    if (result)
                         return ApiNoContent("Congé approuvé avec succès");
                    return ApiNotFound("Congé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/reject")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Reject(int id, [FromBody] RejectLeaveDto rejectDto)
          {
               try
               {
                    var result = await _employeeLeaveService.RejectLeaveAsync(id, rejectDto?.Reason);
                    if (result)
                         return ApiNoContent("Congé rejeté avec succès");
                    return ApiNotFound("Congé non trouvé");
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
                    var result = await _employeeLeaveService.DeleteAsync(id);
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

     public class RejectLeaveDto
     {
          public string Reason { get; set; }
     }
}
