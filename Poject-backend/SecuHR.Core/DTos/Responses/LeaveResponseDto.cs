using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class LeaveResponseDto
     {
          public string LvCode { get; set; }
          public string LvName { get; set; }
          public string LvDescrip { get; set; }
          public int LvDuration { get; set; }
          public string LvPmtTerm { get; set; }
          public int LvCumulent { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}