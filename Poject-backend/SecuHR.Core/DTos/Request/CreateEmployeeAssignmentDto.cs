using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeAssignmentDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "Le code du poste est requis")]
          [StringLength(6, ErrorMessage = "Le code doit avoir 6 caractères")]
          public string StationCode { get; set; }

          [Required(ErrorMessage = "La date d'affectation est requise")]
          public DateTime AssDate { get; set; }

          public string AssStatus { get; set; } = "Actif";

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string? AssComment { get; set; }
     }
}