using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class LoanController : BaseApiController
     {
          private readonly ISalaryLoanService _salaryLoanService;

          public LoanController(ISalaryLoanService salaryLoanService)
          {
               _salaryLoanService = salaryLoanService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _salaryLoanService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _salaryLoanService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("name/{name}")]
          public async Task<IActionResult> GetByName(string name)
          {
               try
               {
                    var result = await _salaryLoanService.GetLoanByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("category/{category}")]
          public async Task<IActionResult> GetByCategory(string category, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _salaryLoanService.GetLoansByCategoryAsync(category, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}/eligibility/{empCode}")]
          public async Task<IActionResult> CheckEligibility(int id, string empCode)
          {
               var result = await _salaryLoanService.IsEmployeeEligibleForLoanAsync(empCode, id);
               return ApiResponse(result);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateSalaryLoanDto createDto)
          {
               try
               {
                    var result = await _salaryLoanService.CreateAsync(createDto);
                    return ApiCreated(result, "Prêt/avance créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateSalaryLoanDto updateDto)
          {
               try
               {
                    var result = await _salaryLoanService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Prêt/avance mis à jour avec succès");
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
                    var result = await _salaryLoanService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Prêt/avance supprimé avec succès");
                    return ApiNotFound("Prêt/avance non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
