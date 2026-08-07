using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class MaterialResponseDto
     {
          public int MatCode { get; set; }
          public string MatType { get; set; }
          public string MatPackage { get; set; }
          public string MatCondition { get; set; }
          public string MatStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}