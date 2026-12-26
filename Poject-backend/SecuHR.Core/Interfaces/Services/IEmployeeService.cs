using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des employés
     /// </summary>
     public interface IEmployeeService : IBaseService<CreateEmployeeDto, UpdateEmployeeDto, EmployeeResponseDto>
     {
          Task<EmployeeResponseDto> GetEmployeeByCodeAsync(string code);
          Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByBranchAsync(int branchId, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByDepartmentAsync(int deptCode, int page = 1, int pageSize = 10);
          Task<bool> UpdateEmployeeStatusAsync(string empCode, string status);
          Task<bool> AddEmployeeContactUrgenceAsync(string empCode, CreateEmployeeContactUrgenceDto contactDto);
          Task<bool> AddEmployeeHealthStatusAsync(string empCode, EmployeeHealthStatusDto healthDto);
          Task<bool> AddEmployeeDoctorAsync(string empCode, CreateEmployeeDoctorDto doctorDto);
          Task<PagedResultDto<EmployeeDoctorResponseDto>> GetAllDoctorsAsync(int page = 1, int pageSize = 10, string search = "");
          Task<EmployeeDoctorResponseDto> GetDoctorByIdAsync(int docCode);
          Task<EmployeeDoctorResponseDto> UpdateDoctorAsync(int docCode, CreateEmployeeDoctorDto doctorDto);
          Task<bool> DeleteDoctorAsync(int docCode);
          Task<bool> AddEmployeeDependentAsync(string empCode, CreateEmployeeDependentDto dependentDto);
          Task<bool> AddEmployeeQualificationAsync(string empCode, CreateEmployeeQualificationDto qualificationDto);
          Task<bool> AddEmployeeExperienceAsync(string empCode, CreateEmployeeExperienceDto experienceDto);
          Task<bool> OnboardEmployeeAsync(string empCode, CreateEmployeeOnboardingDto onboardingDto);
          Task<bool> PromoteEmployeeAsync(string empCode, CreateEmployeePromotionDto promotionDto);
          Task<bool> OffboardEmployeeAsync(string empCode, CreateEmployeeOffboardingDto offboardingDto);
          Task<PagedResultDto<EmployeeResponseDto>> SearchEmployeesAsync(string searchTerm, string status, int page = 1, int pageSize = 10);
          Task<EmployeeDashboardDto> GetEmployeeDashboardAsync();

          // Un dto nul efface la ligne.
          Task<bool> EditDependentAsync(string empCode, int code, CreateEmployeeDependentDto? dto);
          Task<bool> EditQualificationAsync(string empCode, int code, CreateEmployeeQualificationDto? dto);
          Task<bool> EditExperienceAsync(string empCode, int code, CreateEmployeeExperienceDto? dto);
          Task<bool> EditOnboardingAsync(string empCode, int code, CreateEmployeeOnboardingDto? dto);
          Task<bool> EditPromotionAsync(string empCode, int code, CreateEmployeePromotionDto? dto);
          Task<bool> EditOffboardingAsync(string empCode, int code, CreateEmployeeOffboardingDto? dto);
          Task<bool> DeleteContactAsync(string empCode);

          Task<System.Collections.Generic.List<EmployeeBenefitDto>> GetBenefitsAsync(string empCode, string search);
          Task SaveBenefitAsync(EmployeeBenefitDto dto);
          Task<bool> DeleteBenefitAsync(string empCode, int benefitCode);
          Task<System.Collections.Generic.List<EmployeeDeductibleDto>> GetDeductiblesAsync(string empCode, string search);
          Task SaveDeductibleAsync(EmployeeDeductibleDto dto);
          Task<bool> DeleteDeductibleAsync(string empCode, int deductCode);
     }

     public class EmployeeBenefitDto
     {
          public string EmpCode { get; set; } = "";
          public string? EmployeeName { get; set; }
          public int BenefitCode { get; set; }
          public string? BenefitName { get; set; }
          public System.DateTime EmpBnfDate { get; set; }
          public decimal EmpBnfVal { get; set; }
          public bool EmpBnfPay { get; set; } = true;
          [System.ComponentModel.DataAnnotations.StringLength(60)]
          public string? EmpBnfComment { get; set; }
     }

     public class EmployeeDeductibleDto
     {
          public string EmpCode { get; set; } = "";
          public string? EmployeeName { get; set; }
          public int DeductCode { get; set; }
          public string? DeductName { get; set; }
          public System.DateTime EmpDctEdate { get; set; }
          public string EmpDctStatus { get; set; } = "Actif";
          /// <summary>Utilisé quand le déductible n'a pas de formule.</summary>
          public decimal EmpDctAmnt { get; set; }
     }

     public class EmployeeHealthStatusDto
     {
          public bool Allergy { get; set; }
          public string AllergyList { get; set; }
          public string MedPurpose { get; set; }
          public int? DocCode { get; set; }
     }

     public class CreateEmployeeDoctorDto
     {
          public string DocName { get; set; }
          public string DocPhone { get; set; }
          public int? AddressCode { get; set; }
     }

     public class CreateEmployeeContactUrgenceDto
     {
          public string ContactFname { get; set; }
          public string ContactLname { get; set; }
          public string ContactNumber { get; set; }
          public string ContactLink { get; set; }
     }

     public class CreateEmployeeDependentDto
     {
          public string DepFname { get; set; }
          public string DepLname { get; set; }
          public string DepSex { get; set; }
          public System.DateTime DepBirthdate { get; set; }
          public string DepLink { get; set; }
          public string? DepPhone { get; set; }
          public string? DepEmail { get; set; }
     }

     public class CreateEmployeeQualificationDto
     {
          public string EmpStudy { get; set; }
          public System.DateTime StudySdate { get; set; }
          public System.DateTime StudyEdate { get; set; }
          public string? StudyDuration { get; set; }
          public string? StudyGrade { get; set; }
     }

     public class CreateEmployeeExperienceDto
     {
          public System.DateTime ExpSdate { get; set; }
          public System.DateTime ExpEdate { get; set; }
          public string ExpTitle { get; set; }
          public string EmployerName { get; set; }
          public string EmployerArea { get; set; }
          public string EmployerCountry { get; set; }
     }

     public class CreateEmployeeOnboardingDto
     {
          public System.DateTime EmpOnbDate { get; set; }
          public int EmpSalCode { get; set; }
          public string? EmpOnbComment { get; set; }
     }

     public class CreateEmployeePromotionDto
     {
          public int FunctCode { get; set; }
          public int EmpSalCode { get; set; }
          public System.DateTime EmpPromSdate { get; set; }
          public string? EmpPromComment { get; set; }
     }

     public class CreateEmployeeOffboardingDto
     {
          public System.DateTime EmpOffDate { get; set; }
          public string EmpOffReason { get; set; }
          public string? EmpOffComment { get; set; }
     }

     public class EmployeeDashboardDto
     {
          public int TotalEmployees { get; set; }
          public int ActiveEmployees { get; set; }
          public int OnLeaveEmployees { get; set; }
          public int InactiveEmployees { get; set; }
          public int ActiveStations { get; set; }
          public decimal TotalLoans { get; set; }
          public decimal TotalBenefits { get; set; }
     }
}