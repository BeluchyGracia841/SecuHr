using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     /// <summary>
     /// What has to be known to turn an applicant into an employee. The salary
     /// is part of it: an employee with none cannot be paid, and until now the
     /// gap only surfaced weeks later, when a payroll run stopped on them.
     /// </summary>
     public class HireApplicantDto
     {
          [Required(ErrorMessage = "Le montant du salaire est requis")]
          [Range(0.01, double.MaxValue, ErrorMessage = "Le salaire doit être supérieur à zéro")]
          public decimal EmpSalAmount { get; set; }

          [Required(ErrorMessage = "Le type de salaire est requis")]
          [StringLength(10)]
          public string EmpSalType { get; set; } = "Mois"; // "Mois", "Jour", "Heure"

          [StringLength(10)]
          public string? EmpSalFrequency { get; set; } // "Mensuel", "Quinzaine"

          /// <summary>Defaults to today.</summary>
          public DateTime? EmpHiringDate { get; set; }

          /// <summary>Defaults to the hiring date.</summary>
          public DateTime? EmpSalSdate { get; set; }
     }
}
