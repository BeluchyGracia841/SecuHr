using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class SanctionResponseDto
     {
          public string SancCode { get; set; }
          public string SancName { get; set; }
          public string SancDescrip { get; set; }
          public decimal SancValue { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}