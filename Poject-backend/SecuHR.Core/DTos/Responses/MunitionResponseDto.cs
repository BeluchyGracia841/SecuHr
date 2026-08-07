using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class MunitionResponseDto
     {
          public int MntCode { get; set; }
          public string MntCaliber { get; set; }
          public string MntPackage { get; set; }
          public string MntCondition { get; set; }
          public string MntStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}