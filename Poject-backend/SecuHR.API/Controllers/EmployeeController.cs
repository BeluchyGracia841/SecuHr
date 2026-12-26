using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.HrRead)]
     public class EmployeeController : BaseApiController
     {
          private readonly IEmployeeService _employeeService;

          public EmployeeController(IEmployeeService employeeService)
          {
               _employeeService = employeeService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _employeeService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _employeeService.GetEmployeeByCodeAsync(id);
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
               var result = await _employeeService.GetEmployeesByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("branch/{branchId}")]
          public async Task<IActionResult> GetByBranch(int branchId, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeService.GetEmployeesByBranchAsync(branchId, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("department/{deptCode}")]
          public async Task<IActionResult> GetByDepartment(int deptCode, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeService.GetEmployeesByDepartmentAsync(deptCode, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("search")]
          public async Task<IActionResult> Search([FromQuery] string searchTerm, [FromQuery] string status = "", [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _employeeService.SearchEmployeesAsync(searchTerm, status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("dashboard")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> GetDashboard()
          {
               var dashboard = await _employeeService.GetEmployeeDashboardAsync();
               return ApiResponse(dashboard);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Create([FromBody] CreateEmployeeDto createDto)
          {
               try
               {
                    var result = await _employeeService.CreateAsync(createDto);
                    return ApiCreated(result, "Employé créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdateEmployeeDto updateDto)
          {
               try
               {
                    var result = await _employeeService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Employé mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{id}/status")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateStatusDto statusDto)
          {
               try
               {
                    var result = await _employeeService.UpdateEmployeeStatusAsync(id, statusDto.Status);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Employé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/contact-urgence")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddContactUrgence(string id, [FromBody] CreateEmployeeContactUrgenceDto contactDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeContactUrgenceAsync(id, contactDto);
                    return ApiResponse(result, "Contact d'urgence enregistré avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/health-status")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddHealthStatus(string id, [FromBody] EmployeeHealthStatusDto healthDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeHealthStatusAsync(id, healthDto);
                    return ApiResponse(result, "État de santé ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/doctor")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddDoctor(string id, [FromBody] CreateEmployeeDoctorDto doctorDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeDoctorAsync(id, doctorDto);
                    return ApiResponse(result, "Médecin ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpGet("doctors")]
          public async Task<IActionResult> GetAllDoctors([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "")
          {
               var result = await _employeeService.GetAllDoctorsAsync(page, pageSize, search);
               return ApiResponse(result);
          }

          [HttpGet("doctors/{docCode}")]
          public async Task<IActionResult> GetDoctorById(int docCode)
          {
               try
               {
                    var result = await _employeeService.GetDoctorByIdAsync(docCode);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPut("doctors/{docCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> UpdateDoctor(int docCode, [FromBody] CreateEmployeeDoctorDto doctorDto)
          {
               try
               {
                    var result = await _employeeService.UpdateDoctorAsync(docCode, doctorDto);
                    return ApiResponse(result, "Médecin mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("doctors/{docCode}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> DeleteDoctor(int docCode)
          {
               try
               {
                    var result = await _employeeService.DeleteDoctorAsync(docCode);
                    if (result)
                         return ApiNoContent("Médecin supprimé avec succès");
                    return ApiNotFound("Médecin non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/dependent")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddDependent(string id, [FromBody] CreateEmployeeDependentDto dependentDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeDependentAsync(id, dependentDto);
                    return ApiResponse(result, "Dépendant ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/qualification")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddQualification(string id, [FromBody] CreateEmployeeQualificationDto qualificationDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeQualificationAsync(id, qualificationDto);
                    return ApiResponse(result, "Qualification ajoutée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/experience")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> AddExperience(string id, [FromBody] CreateEmployeeExperienceDto experienceDto)
          {
               try
               {
                    var result = await _employeeService.AddEmployeeExperienceAsync(id, experienceDto);
                    return ApiResponse(result, "Expérience ajoutée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/onboard")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Onboard(string id, [FromBody] CreateEmployeeOnboardingDto onboardingDto)
          {
               try
               {
                    var result = await _employeeService.OnboardEmployeeAsync(id, onboardingDto);
                    return ApiResponse(result, "Intégration effectuée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/promote")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Promote(string id, [FromBody] CreateEmployeePromotionDto promotionDto)
          {
               try
               {
                    var result = await _employeeService.PromoteEmployeeAsync(id, promotionDto);
                    return ApiResponse(result, "Promotion effectuée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{id}/offboard")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public async Task<IActionResult> Offboard(string id, [FromBody] CreateEmployeeOffboardingDto offboardingDto)
          {
               try
               {
                    var result = await _employeeService.OffboardEmployeeAsync(id, offboardingDto);
                    return ApiResponse(result, "Fin de service enregistrée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ---------- Lignes rattachées à l'employé ----------

          private Task<IActionResult> Edited(Task<bool> edit, string message) => Attempt(async () =>
               await edit ? ApiResponse(true, message) : ApiNotFound("Ligne non trouvée"));

          [HttpDelete("{id}/contact-urgence")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteContact(string id) =>
               Edited(_employeeService.DeleteContactAsync(id), "Effacé avec succès");

          [HttpPut("{id}/dependent/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdateDependent(string id, int code, [FromBody] CreateEmployeeDependentDto dto) =>
               Edited(_employeeService.EditDependentAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/dependent/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteDependent(string id, int code) =>
               Edited(_employeeService.EditDependentAsync(id, code, null), "Effacé avec succès");

          [HttpPut("{id}/qualification/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdateQualification(string id, int code, [FromBody] CreateEmployeeQualificationDto dto) =>
               Edited(_employeeService.EditQualificationAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/qualification/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteQualification(string id, int code) =>
               Edited(_employeeService.EditQualificationAsync(id, code, null), "Effacé avec succès");

          [HttpPut("{id}/experience/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdateExperience(string id, int code, [FromBody] CreateEmployeeExperienceDto dto) =>
               Edited(_employeeService.EditExperienceAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/experience/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteExperience(string id, int code) =>
               Edited(_employeeService.EditExperienceAsync(id, code, null), "Effacé avec succès");

          [HttpPut("{id}/onboard/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdateOnboarding(string id, int code, [FromBody] CreateEmployeeOnboardingDto dto) =>
               Edited(_employeeService.EditOnboardingAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/onboard/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteOnboarding(string id, int code) =>
               Edited(_employeeService.EditOnboardingAsync(id, code, null), "Effacé avec succès");

          [HttpPut("{id}/promote/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdatePromotion(string id, int code, [FromBody] CreateEmployeePromotionDto dto) =>
               Edited(_employeeService.EditPromotionAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/promote/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeletePromotion(string id, int code) =>
               Edited(_employeeService.EditPromotionAsync(id, code, null), "Effacé avec succès");

          [HttpPut("{id}/offboard/{code:int}")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> UpdateOffboarding(string id, int code, [FromBody] CreateEmployeeOffboardingDto dto) =>
               Edited(_employeeService.EditOffboardingAsync(id, code, dto), "Modifié avec succès");

          [HttpDelete("{id}/offboard/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteOffboarding(string id, int code) =>
               Edited(_employeeService.EditOffboardingAsync(id, code, null), "Effacé avec succès");

          // ---------- Bénéfices et déductibles ----------

          [HttpGet("benefits")]
          public async Task<IActionResult> GetBenefits([FromQuery] string? empCode, [FromQuery] string? search) =>
               ApiResponse(await _employeeService.GetBenefitsAsync(empCode ?? "", search ?? ""));

          [HttpPost("benefits")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> SaveBenefit([FromBody] EmployeeBenefitDto dto) => Attempt(async () =>
          {
               await _employeeService.SaveBenefitAsync(dto);
               return ApiResponse(true, "Bénéfice enregistré avec succès");
          });

          [HttpDelete("benefits/{empCode}/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteBenefit(string empCode, int code) =>
               Edited(_employeeService.DeleteBenefitAsync(empCode, code), "Effacé avec succès");

          [HttpGet("deductibles")]
          public async Task<IActionResult> GetDeductibles([FromQuery] string? empCode, [FromQuery] string? search) =>
               ApiResponse(await _employeeService.GetDeductiblesAsync(empCode ?? "", search ?? ""));

          [HttpPost("deductibles")]
          [Authorize(Roles = AccessRoles.HrWrite)]
          public Task<IActionResult> SaveDeductible([FromBody] EmployeeDeductibleDto dto) => Attempt(async () =>
          {
               await _employeeService.SaveDeductibleAsync(dto);
               return ApiResponse(true, "Déductible enregistré avec succès");
          });

          [HttpDelete("deductibles/{empCode}/{code:int}")]
          [Authorize(Roles = AccessRoles.HrDelete)]
          public Task<IActionResult> DeleteDeductible(string empCode, int code) =>
               Edited(_employeeService.DeleteDeductibleAsync(empCode, code), "Effacé avec succès");

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string id)
          {
               try
               {
                    var result = await _employeeService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Employé supprimé avec succès");
                    return ApiNotFound("Employé non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}