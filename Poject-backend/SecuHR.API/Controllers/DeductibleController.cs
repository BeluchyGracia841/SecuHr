using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class DeductibleController : BaseApiController
     {
          private readonly IDeductibleService _deductibleService;

          public DeductibleController(IDeductibleService deductibleService)
          {
               _deductibleService = deductibleService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _deductibleService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _deductibleService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("abrev/{abrev}")]
          public async Task<IActionResult> GetByAbrev(string abrev)
          {
               try
               {
                    var result = await _deductibleService.GetDeductibleByAbrevAsync(abrev);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("type/{type}")]
          public async Task<IActionResult> GetByType(string type, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _deductibleService.GetDeductiblesByTypeAsync(type, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{deductCode}/amount")]
          public async Task<IActionResult> CalculateAmount(int deductCode, [FromQuery] decimal salary)
          {
               try
               {
                    var result = await _deductibleService.CalculateDeductibleAmountAsync(deductCode, salary);
                    return ApiResponse(new { Amount = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateDeductibleDto createDto)
          {
               try
               {
                    var result = await _deductibleService.CreateAsync(createDto);
                    return ApiCreated(result, "Déductible créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateDeductibleDto updateDto)
          {
               try
               {
                    var result = await _deductibleService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Déductible mis à jour avec succès");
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
                    var result = await _deductibleService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Déductible supprimé avec succès");
                    return ApiNotFound("Déductible non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ----- Formules (sous-menu "Déductible" du cadre conceptuel) -----

          [HttpPost("{deductCode}/formula")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> AddFormula(int deductCode, [FromBody] CreateFormulaDto formulaDto)
          {
               try
               {
                    var result = await _deductibleService.AddFormulaToDeductibleAsync(deductCode, formulaDto);
                    if (result)
                         return ApiCreated(result, "Formule ajoutée avec succès");
                    return ApiBadRequest("Impossible d'ajouter la formule");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("formula/{formulaCode}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> RemoveFormula(int formulaCode)
          {
               try
               {
                    var result = await _deductibleService.RemoveFormulaFromDeductibleAsync(formulaCode);
                    if (result)
                         return ApiNoContent("Formule supprimée avec succès");
                    return ApiNotFound("Formule non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpGet("{deductCode}/amount-with-formula")]
          public async Task<IActionResult> CalculateWithFormula(int deductCode, [FromQuery] decimal salary)
          {
               try
               {
                    var result = await _deductibleService.CalculateDeductibleWithFormulaAsync(deductCode, salary);
                    return ApiResponse(new { Amount = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }
     }
}
