using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeLoanResponseDto
     {
          public string? EmployeeName { get; set; }
          public int EmpLnCode { get; set; }
          public int SlCode { get; set; }
          public string SlName { get; set; }
          public string EmpCode { get; set; }
          public DateTime EmpLnDate { get; set; }
          public decimal EmpLnGrant { get; set; }
          public decimal EmpLnInterest { get; set; }
          public decimal EmpLnDebt { get; set; }
          public int EmpLnTerm { get; set; }
          public decimal EmpLnLevy { get; set; }
          public decimal EmpLnTlevy { get; set; }
          public string EmpLnStatus { get; set; }
          public decimal ActualBalance { get; set; }
          public List<EmployeeLoanBalanceResponseDto> Balances { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class EmployeeLoanBalanceResponseDto
     {
          public int EmpLnBalCode { get; set; }
          public decimal AccrPmnt { get; set; }
          public decimal PrvBal { get; set; }
          public decimal ActualBal { get; set; }
          public DateTime CreatedAt { get; set; }
     }
}