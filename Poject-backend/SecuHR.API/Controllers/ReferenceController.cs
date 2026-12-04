using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class ReferenceController : BaseApiController
     {
          private readonly IReferenceService _referenceService;

          public ReferenceController(IReferenceService referenceService)
          {
               _referenceService = referenceService;
          }

          // --- Tierce Référence (liste globale des personnes de référence) ---

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _referenceService.GetAllThirdReferencesAsync(page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _referenceService.GetThirdReferenceByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateThirdReferenceDto createDto)
          {
               try
               {
                    var result = await _referenceService.AddThirdReferenceAsync(createDto);
                    if (result)
                         return ApiCreated(createDto, "Référence créée avec succès");
                    return ApiBadRequest("Impossible de créer la référence");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateThirdReferenceDto updateDto)
          {
               try
               {
                    var result = await _referenceService.UpdateThirdReferenceAsync(id, updateDto);
                    if (result)
                         return ApiResponse(updateDto, "Référence mise à jour avec succès");
                    return ApiNotFound("Référence non trouvée");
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
                    var result = await _referenceService.RemoveReferenceAsync(id);
                    if (result)
                         return ApiNoContent("Référence supprimée avec succès");
                    return ApiNotFound("Référence non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // --- Liens Employé / Aspirant <-> Référence ---

          [HttpGet("employee/{empCode}")]
          public async Task<IActionResult> GetForEmployee(string empCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _referenceService.GetReferencesForEmployeeAsync(empCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("applicant/{apCode}")]
          public async Task<IActionResult> GetForApplicant(string apCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _referenceService.GetReferencesForApplicantAsync(apCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("employee/{empCode}/{trefCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> LinkToEmployee(string empCode, int trefCode)
          {
               try
               {
                    var result = await _referenceService.AddReferenceToEmployeeAsync(empCode, trefCode);
                    if (result)
                         return ApiNoContent("Référence liée à l'employé avec succès");
                    return ApiNotFound("Employé ou référence non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("applicant/{apCode}/{trefCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> LinkToApplicant(string apCode, int trefCode)
          {
               try
               {
                    var result = await _referenceService.AddReferenceToApplicantAsync(apCode, trefCode);
                    if (result)
                         return ApiNoContent("Référence liée à l'aspirant avec succès");
                    return ApiNotFound("Aspirant ou référence non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
