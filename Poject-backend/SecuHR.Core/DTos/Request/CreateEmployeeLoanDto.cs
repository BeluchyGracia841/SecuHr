using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeLoanDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "Le type de prêt est requis")]
          public int SlCode { get; set; }

          [Required(ErrorMessage = "La date d'octroi est requise")]
          public DateTime EmpLnDate { get; set; }

          [Required(ErrorMessage = "Le montant est requis")]
          [Range(0, double.MaxValue, ErrorMessage = "Le montant doit être positif")]
          public decimal EmpLnGrant { get; set; }

          [Range(0, double.MaxValue, ErrorMessage = "L'intérêt doit être positif")]
          public decimal EmpLnInterest { get; set; } = 0;

          [Required(ErrorMessage = "Le nombre de termes est requis")]
          [Range(1, int.MaxValue, ErrorMessage = "Le nombre de termes doit être supérieur à 0")]
          public int EmpLnTerm { get; set; }

          public decimal EmpLnTlevy { get; set; }
     }
}