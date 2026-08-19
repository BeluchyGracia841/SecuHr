using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeSanctionDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "Le code sanction est requis")]
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string SancCode { get; set; }

          [Required(ErrorMessage = "La date est requise")]
          public DateTime EmpSancDate { get; set; }

          public decimal EmpSancValue { get; set; }

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string? SancComment { get; set; }
     }
}