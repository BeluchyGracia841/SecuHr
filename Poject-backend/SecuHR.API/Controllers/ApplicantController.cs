using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.ApplicantRead)]
     public class ApplicantController : BaseApiController
     {
          private readonly IApplicantService _applicantService;

          public ApplicantController(IApplicantService applicantService)
          {
               _applicantService = applicantService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _applicantService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{code}")]
          public async Task<IActionResult> GetByCode(string code)
          {
               try
               {
                    var result = await _applicantService.GetApplicantByCodeAsync(code);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("status/{status}")]
          public async Task<IActionResult> GetByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _applicantService.GetApplicantsByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("search")]
          public async Task<IActionResult> Search([FromQuery] string term = "", [FromQuery] string status = "", [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _applicantService.SearchApplicantsAsync(term, status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> Create([FromBody] CreateApplicantDto createDto)
          {
               try
               {
                    var result = await _applicantService.CreateAsync(createDto);
                    return ApiCreated(result, "Aspirant créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{code}")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> Update(string code, [FromBody] UpdateApplicantDto updateDto)
          {
               try
               {
                    var result = await _applicantService.UpdateAsync(code, updateDto);
                    return ApiResponse(result, "Aspirant mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{code}/status")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> UpdateStatus(string code, [FromBody] UpdateApplicantStatusDto statusDto)
          {
               try
               {
                    var result = await _applicantService.UpdateApplicantStatusAsync(code, statusDto.Status, statusDto.Comment);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Aspirant non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{code}/reference/{trefCode}")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> AddReference(string code, int trefCode)
          {
               try
               {
                    var result = await _applicantService.AddReferenceToApplicantAsync(code, trefCode);
                    if (result)
                         return ApiNoContent("Référence ajoutée avec succès");
                    return ApiNotFound("Aspirant ou référence non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{code}/reference/{trefCode}")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> RemoveReference(string code, int trefCode)
          {
               try
               {
                    var result = await _applicantService.RemoveReferenceFromApplicantAsync(code, trefCode);
                    if (result)
                         return ApiNoContent("Référence retirée avec succès");
                    return ApiNotFound("Aspirant ou référence non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{code}/files")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> SubmitFiles(string code, [FromBody] SubmitApplicantFilesDto filesDto)
          {
               try
               {
                    var result = await _applicantService.SubmitApplicantFilesAsync(code, filesDto.FileList);
                    if (result)
                         return ApiNoContent("Fichiers soumis avec succès");
                    return ApiNotFound("Aspirant non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{code}/evaluate")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> Evaluate(string code, [FromBody] EvaluateApplicantDto evalDto)
          {
               try
               {
                    var result = await _applicantService.EvaluateApplicantAsync(code, evalDto.WrittenScore, evalDto.PhysicalTest, evalDto.HealthStatus);
                    if (result)
                         return ApiNoContent("Évaluation enregistrée avec succès");
                    return ApiNotFound("Aspirant non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{code}/hire")]
          [Authorize(Roles = AccessRoles.ApplicantWrite)]
          public async Task<IActionResult> Hire(string code, [FromBody] HireApplicantDto hireDto)
          {
               try
               {
                    // Returns the employee created, so the caller can go straight
                    // to the new record instead of hunting for it in the list.
                    var empCode = await _applicantService.HireApplicantAsync(code, hireDto);
                    return ApiCreated(new { EmpCode = empCode }, "Aspirant embauché avec succès");
               }
               catch (KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{code}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string code)
          {
               try
               {
                    var result = await _applicantService.DeleteAsync(code);
                    if (result)
                         return ApiNoContent("Aspirant supprimé avec succès");
                    return ApiNotFound("Aspirant non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class UpdateApplicantStatusDto
     {
          public string Status { get; set; }
          public string Comment { get; set; }
     }

     public class SubmitApplicantFilesDto
     {
          public string FileList { get; set; }
     }

     public class EvaluateApplicantDto
     {
          public int WrittenScore { get; set; }
          public int PhysicalTest { get; set; }
          public string HealthStatus { get; set; }
     }
}
