using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeLeaveResponseDto
     {
          public int EmpLvCode { get; set; }
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public string LeaveCode { get; set; }
          public string LeaveName { get; set; }
          public DateTime EmpLvSdate { get; set; }
          public DateTime EmpLvEdate { get; set; }
          public int EmpLvDuration { get; set; }
          public string Status { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}