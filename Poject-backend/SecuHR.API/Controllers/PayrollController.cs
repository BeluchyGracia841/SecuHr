using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.PayrollRead)]
     public class PayrollController : BaseApiController
     {
          private readonly IPayrollService _payrollService;

          public PayrollController(IPayrollService payrollService)
          {
               _payrollService = payrollService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _payrollService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _payrollService.GetPayrollByCodeAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("period")]
          public async Task<IActionResult> GetByPeriod([FromQuery] DateTime startDate, [FromQuery] DateTime endDate, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _payrollService.GetPayrollsByPeriodAsync(startDate, endDate, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("status/{status}")]
          public async Task<IActionResult> GetByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _payrollService.GetPayrollsByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}/summary")]
          public async Task<IActionResult> GetSummary(string id)
          {
               try
               {
                    var result = await _payrollService.GetPayrollSummaryAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/totals")]
          public async Task<IActionResult> GetTotals(string id)
          {
               try
               {
                    var result = await _payrollService.GetPayrollTotalsAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/validate")]
          public async Task<IActionResult> Validate(string id)
          {
               var result = await _payrollService.ValidatePayrollAsync(id);
               return ApiResponse(new { IsValid = result });
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.PayrollWrite)]
          public async Task<IActionResult> Generate([FromBody] CreatePayrollDto createDto)
          {
               try
               {
                    var result = await _payrollService.GeneratePayrollAsync(createDto);
                    return ApiCreated(result, "Paie générée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.PayrollWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdatePayrollDto updateDto)
          {
               try
               {
                    var result = await _payrollService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Paie mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/post")]
          [Authorize(Roles = AccessRoles.PayrollPost)]
          public async Task<IActionResult> Post(string id)
          {
               try
               {
                    var result = await _payrollService.PostPayrollAsync(id);
                    if (result)
                         return ApiNoContent("Paie finalisée avec succès");
                    return ApiNotFound("Paie non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/unpost")]
          [Authorize(Roles = AccessRoles.PayrollPost)]
          public async Task<IActionResult> Unpost(string id)
          {
               try
               {
                    var result = await _payrollService.UnpostPayrollAsync(id);
                    if (result)
                         return ApiNoContent("Paie réactivée avec succès");
                    return ApiNotFound("Paie non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/regenerate")]
          [Authorize(Roles = AccessRoles.PayrollPost)]
          public async Task<IActionResult> Regenerate(string id)
          {
               try
               {
                    var result = await _payrollService.RegeneratePayrollAsync(id);
                    if (result)
                         return ApiNoContent("Paie régénérée avec succès");
                    return ApiNotFound("Paie non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}/employee/{empCode}")]
          [Authorize(Roles = AccessRoles.PayrollWrite)]
          public async Task<IActionResult> UpdateEmployeePayroll(string id, string empCode, [FromBody] UpdateEmployeePayrollDto updateDto)
          {
               try
               {
                    var result = await _payrollService.UpdateEmployeePayrollAsync(id, empCode, updateDto);
                    if (result)
                         return ApiNoContent("Paie employé mise à jour avec succès");
                    return ApiNotFound("Paie employé non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.PayrollPost)]
          public async Task<IActionResult> Delete(string id)
          {
               try
               {
                    var result = await _payrollService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Paie supprimée avec succès");
                    return ApiNotFound("Paie non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}