using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class VehicleResponseDto
     {
          public string VhVin { get; set; }
          public string VhEngineserie { get; set; }
          public string VhMark { get; set; }
          public string VhModel { get; set; }
          public int VhYear { get; set; }
          public string VhPower { get; set; }
          public string VhType { get; set; }
          public string VhColor { get; set; }
          public string VhCondition { get; set; }
          public string VhStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}