using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeDto
     {
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string? EmpCode { get; set; }

          [StringLength(60, ErrorMessage = "Le prénom ne peut pas dépasser 60 caractères")]
          public string? EmpFirstname { get; set; }

          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string? EmpLastname { get; set; }

          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string? EmpPhone1 { get; set; }

          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string? EmpPhone2 { get; set; }

          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string? EmpEmail { get; set; }

          [StringLength(3, ErrorMessage = "Le groupe sanguin doit avoir 3 caractères")]
          public string? EmpBloodg { get; set; }

          public string? EmpMstatus { get; set; }
          public string? EmpStatus { get; set; }
     }
}