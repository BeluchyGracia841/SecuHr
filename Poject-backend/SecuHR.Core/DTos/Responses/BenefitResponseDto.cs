using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class BenefitResponseDto
     {
          public int BenefitCode { get; set; }
          public string BenefitName { get; set; }
          public string BenefitDescrip { get; set; }
          public string BenefitEligibility { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}