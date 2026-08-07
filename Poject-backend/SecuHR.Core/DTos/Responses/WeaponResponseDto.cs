using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class WeaponResponseDto
     {
          public string WpSerie { get; set; }
          public string WpMark { get; set; }
          public string WpModel { get; set; }
          public string WpCaliber { get; set; }
          public string WpType { get; set; }
          public string WpCondition { get; set; }
          public string WpStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}