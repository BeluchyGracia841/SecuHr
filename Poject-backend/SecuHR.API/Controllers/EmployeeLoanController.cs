using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeLoanController : BaseApiController
     {
          private readonly IEmployeeLoanService _employeeLoanService;

          public EmployeeLoanController(IEmployeeLoanService employeeLoanService)
          {
               _employeeLoanService = employeeLoanService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string filter = "") =>
               ApiResponse(await _employeeLoanService.GetAllAsync(page, pageSize, search, filter));

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeLoanService.GetLoansForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("employee/{empCode}/eligibility")]
          public async Task<IActionResult> CheckEligibility(string empCode)
          {
               var result = await _employeeLoanService.IsEmployeeEligibleForNewLoanAsync(empCode);
               return ApiResponse(new { Eligible = result });
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _employeeLoanService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/balance")]
          public async Task<IActionResult> GetBalance(int id)
          {
               try
               {
                    var result = await _employeeLoanService.GetLoanBalanceAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeLoanDto createDto)
          {
               try
               {
                    var result = await _employeeLoanService.CreateAsync(createDto);
                    return ApiCreated(result, "Prêt/avance ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeLoanDto updateDto)
          {
               try
               {
                    var result = await _employeeLoanService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Prêt/avance mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/close")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Close(int id)
          {
               try
               {
                    var result = await _employeeLoanService.CloseLoanAsync(id);
                    if (result)
                         return ApiNoContent("Prêt/avance fermé avec succès");
                    return ApiNotFound("Prêt/avance non trouvé");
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
                    var result = await _employeeLoanService.DeleteAsync(id);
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
