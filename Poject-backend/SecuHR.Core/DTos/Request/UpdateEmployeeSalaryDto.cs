using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeSalaryDto
     {
          public DateTime? EmpSalSdate { get; set; }
          public string? EmpSalType { get; set; }

          [StringLength(10)]
          public string? EmpSalFrequency { get; set; }

          [Range(0, double.MaxValue, ErrorMessage = "Le montant doit être positif")]
          public decimal? EmpSalAmount { get; set; }
     }
}