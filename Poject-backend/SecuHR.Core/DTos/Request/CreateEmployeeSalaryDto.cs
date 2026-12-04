using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeSalaryDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "La date d'octroi est requise")]
          public DateTime EmpSalSdate { get; set; }

          [Required(ErrorMessage = "Le type de salaire est requis")]
          public string EmpSalType { get; set; } // "Heure", "Jour", "Mois"

          [Required(ErrorMessage = "Le montant est requis")]
          [Range(0, double.MaxValue, ErrorMessage = "Le montant doit être positif")]
          public decimal EmpSalAmount { get; set; }

          // Optional: left out, the salary is monthly, which is what every
          // existing record is.
          [StringLength(10)]
          public string? EmpSalFrequency { get; set; } // "Mensuel", "Quinzaine"
     }
}