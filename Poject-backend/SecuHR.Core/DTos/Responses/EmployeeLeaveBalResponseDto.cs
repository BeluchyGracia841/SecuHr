using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeLeaveBalResponseDto
     {
          public string EmpCode { get; set; }
          public decimal EmpLvAlloc { get; set; }
          public string EmpEffecLv { get; set; }
          public decimal EmpLvCons { get; set; }
          public decimal EmpLvBal { get; set; }
          public string EmpLeaveStatus { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}