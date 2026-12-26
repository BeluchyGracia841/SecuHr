using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class PayrollResponseDto
     {
          public string PyrCode { get; set; }
          public DateTime PyrDate { get; set; }
          public string PyrName { get; set; }
          public DateTime PyrStartdate { get; set; }
          public DateTime PyrEnddate { get; set; }
          public string PyrStatus { get; set; }
          public string PyrFrequency { get; set; }
          public decimal PyrTgsalary { get; set; }
          public decimal OtherTearnings { get; set; }
          public decimal PyrTwidthdraw { get; set; }
          public decimal PyrTsnalary { get; set; }
          public int? BranchId { get; set; }
          public List<EmployeePayrollResponseDto> Employees { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class EmployeePayrollResponseDto
     {
          public string EmpCode { get; set; }
          public string EmpyrName { get; set; }
          public string EmpId { get; set; }
          public decimal EmpyrGsalary { get; set; }
          public decimal EmpyrOthearnings { get; set; }
          public decimal EmpyrBacklog { get; set; }
          public decimal EmpyrAllwithdraws { get; set; }
          public decimal EmpyrNsalary { get; set; }
          public decimal EmpyrTovertime { get; set; }
          public decimal EmpyrTbenefit { get; set; }
          public decimal EmpyrTdeductible { get; set; }
          public decimal EmpyrTsloan { get; set; }
          public decimal EmpyrTsanc { get; set; }
          public List<PayrollLineDto> Lines { get; set; } = new();
     }

     public class PayrollLineDto
     {
          public string Kind { get; set; }
          public string Reference { get; set; }
          public string Label { get; set; }
          public decimal? Quantity { get; set; }
          public decimal Amount { get; set; }
     }
}