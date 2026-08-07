using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class ApplicantResponseDto
     {
          public string ApCode { get; set; }
          public string ApFirstname { get; set; }
          public string ApLastname { get; set; }
          public string FullName => $"{ApFirstname} {ApLastname}";
          public decimal? ApHeight { get; set; }
          public decimal? ApWeight { get; set; }
          public string ApTraining { get; set; }
          public string ApplicationStatus { get; set; }
          public string StatusComment { get; set; }
          public int? BranchId { get; set; }
          public int? AddressCode { get; set; }
          public AddressResponseDto Address { get; set; }
          public ApplicantFileResponseDto ApplicantFile { get; set; }
          public ApplicantEvaluationResponseDto Evaluation { get; set; }
          public List<ReferenceLinkResponseDto> ReferenceLinks { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class ApplicantFileResponseDto
     {
          public int ApfCode { get; set; }
          public DateTime ApfDate { get; set; }
          public string ApfFile { get; set; }
     }

     public class ApplicantEvaluationResponseDto
     {
          public decimal? WrittenScore { get; set; }
          public decimal? PhysicalTest { get; set; }
          public string HealthStatus { get; set; }
          public string TestStatus { get; set; }
          public string ApplicantStatus { get; set; }
     }
}