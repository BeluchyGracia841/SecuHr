using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeSanctionResponseDto
     {
          public int EmpSancCode { get; set; }
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public string SancCode { get; set; }
          public string SancName { get; set; }
          public DateTime EmpSancDate { get; set; }
          public decimal EmpSancValue { get; set; }
          public string SancComment { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}