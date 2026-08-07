using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class SalaryLoanResponseDto
     {
          public int SlCode { get; set; }
          public string SlName { get; set; }
          public string SlDescrip { get; set; }
          public string SlCategory { get; set; }
          public string SlEligibility { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}