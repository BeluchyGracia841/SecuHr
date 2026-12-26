using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeSalaryResponseDto
     {
          public string? EmployeeName { get; set; }
          public int EmpSalCode { get; set; }
          public string EmpCode { get; set; }
          public DateTime EmpSalSdate { get; set; }
          public string EmpSalType { get; set; }
          public decimal EmpSalAmount { get; set; }
          public string EmpSalFrequency { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}