using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class DepartmentController : BaseApiController
     {
          private readonly IDepartmentService _departmentService;

          public DepartmentController(IDepartmentService departmentService)
          {
               _departmentService = departmentService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _departmentService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _departmentService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("branch/{branchId}")]
          public async Task<IActionResult> GetByBranch(int branchId, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _departmentService.GetDepartmentsByBranchAsync(branchId, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("status/{status}")]
          public async Task<IActionResult> GetByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _departmentService.GetDepartmentsByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}/employee-count")]
          public async Task<IActionResult> GetEmployeeCount(int id)
          {
               var count = await _departmentService.GetDepartmentEmployeeCountAsync(id);
               return ApiResponse(new { Count = count });
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateDepartmentDto createDto)
          {
               try
               {
                    var result = await _departmentService.CreateAsync(createDto);
                    return ApiCreated(result, "Département créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateDepartmentDto updateDto)
          {
               try
               {
                    var result = await _departmentService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Département mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{id}/status")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusDto statusDto)
          {
               try
               {
                    var result = await _departmentService.UpdateDepartmentStatusAsync(id, statusDto.Status);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Département non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{id}/lead")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> AssignLead(int id, [FromBody] AssignLeadDto leadDto)
          {
               try
               {
                    var result = await _departmentService.AssignDepartmentLeadAsync(id, leadDto.LeadName);
                    if (result)
                         return ApiNoContent("Responsable assigné avec succès");
                    return ApiNotFound("Département non trouvé");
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
                    var result = await _departmentService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Département supprimé avec succès");
                    return ApiNotFound("Département non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class AssignLeadDto
     {
          public string LeadName { get; set; }
     }
}