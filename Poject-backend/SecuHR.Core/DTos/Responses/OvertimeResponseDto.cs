using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class OvertimeResponseDto
     {
          public string OtAbrev { get; set; }
          public string OtDesc { get; set; }
          public string ScheduleName { get; set; }
          public string OtFreq { get; set; }
          public int OtAppTime { get; set; }
          public decimal OtRate { get; set; }
          public string OtComment { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}