using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeResponseDto
     {
          public string EmpCode { get; set; }
          public string EmpFirstname { get; set; }
          public string EmpLastname { get; set; }
          public string FullName => $"{EmpFirstname} {EmpLastname}";
          public string EmpPhone1 { get; set; }
          public string EmpPhone2 { get; set; }
          public string EmpEmail { get; set; }
          public string EmpBloodg { get; set; }
          public string EmpMstatus { get; set; }
          public string EmpId { get; set; }
          public string EmpIdType { get; set; }
          public string EmpSex { get; set; }
          public DateTime EmpHiringDate { get; set; }
          public DateTime EmpBirthDate { get; set; }
          public string EmpStatus { get; set; }
          public int? BranchId { get; set; }
          public string BranchName { get; set; }
          public int? AddressCode { get; set; }
          public AddressResponseDto Address { get; set; }
          public EmployeeContactUrgenceResponseDto ContactUrgence { get; set; }
          public EmployeeHealthStatusResponseDto HealthStatus { get; set; }
          public List<EmployeeDoctorResponseDto> Doctors { get; set; }
          public List<EmployeeDependentResponseDto> Dependents { get; set; }
          public List<EmployeeQualificationResponseDto> Qualifications { get; set; }
          public List<EmployeeExperienceResponseDto> Experiences { get; set; }
          public List<EmployeeSalaryResponseDto> Salaries { get; set; }
          public List<EmployeeOnboardingResponseDto> Onboardings { get; set; }
          public List<EmployeePromotionResponseDto> Promotions { get; set; }
          public EmployeeOffboardingResponseDto Offboarding { get; set; }
          public List<EmployeeLoanResponseDto> Loans { get; set; }
          public EmployeeLeaveBalResponseDto LeaveBalance { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class EmployeeContactUrgenceResponseDto
     {
          public string ContactFname { get; set; }
          public string ContactLname { get; set; }
          public string ContactNumber { get; set; }
          public string ContactLink { get; set; }
     }

     public class EmployeeHealthStatusResponseDto
     {
          public bool Allergy { get; set; }
          public string AllergyList { get; set; }
          public string MedPurpose { get; set; }
          public int? DocCode { get; set; }
     }

     public class EmployeeDoctorResponseDto
     {
          public int DocCode { get; set; }
          public string EmpCode { get; set; }
          public string DocName { get; set; }
          public string DocPhone { get; set; }
          public int? AddressCode { get; set; }
          public AddressResponseDto Address { get; set; }
     }

     public class EmployeeDependentResponseDto
     {
          public int DepCode { get; set; }
          public string DepFname { get; set; }
          public string DepLname { get; set; }
          public string DepSex { get; set; }
          public DateTime DepBirthdate { get; set; }
          public string DepLink { get; set; }
          public string DepPhone { get; set; }
          public string DepEmail { get; set; }
     }

     public class EmployeeQualificationResponseDto
     {
          public int QCode { get; set; }
          public string EmpStudy { get; set; }
          public DateTime StudySdate { get; set; }
          public DateTime StudyEdate { get; set; }
          public string StudyDuration { get; set; }
          public string StudyGrade { get; set; }
     }

     public class EmployeeExperienceResponseDto
     {
          public int ExpCode { get; set; }
          public DateTime ExpSdate { get; set; }
          public DateTime ExpEdate { get; set; }
          public string ExpTitle { get; set; }
          public string EmployerName { get; set; }
          public string EmployerArea { get; set; }
          public string EmployerCountry { get; set; }
     }

     public class EmployeeOnboardingResponseDto
     {
          public int EmpRntCode { get; set; }
          public DateTime EmpOnbDate { get; set; }
          public int EmpSalCode { get; set; }
          public string EmpOnbComment { get; set; }
     }

     public class EmployeePromotionResponseDto
     {
          public int EmpPromCode { get; set; }
          public int FunctCode { get; set; }
          public string FunctionName { get; set; }
          public int EmpSalCode { get; set; }
          public DateTime EmpPromSdate { get; set; }
          public string EmpPromComment { get; set; }
     }

     public class EmployeeOffboardingResponseDto
     {
          public int EmpOffCode { get; set; }
          public DateTime EmpOffDate { get; set; }
          public string EmpOffReason { get; set; }
          public string EmpOffComment { get; set; }
     }
}