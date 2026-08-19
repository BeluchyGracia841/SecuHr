using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateStationDto
     {
          [StringLength(6, ErrorMessage = "Le code doit avoir 6 caractères")]
          public string? Scode { get; set; }

          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string? Sname { get; set; }

          [StringLength(60, ErrorMessage = "Le nom ne peut pas dépasser 60 caractères")]
          public string? ScontactName { get; set; }

          [StringLength(40, ErrorMessage = "Le titre ne peut pas dépasser 40 caractères")]
          public string? ScontactTitle { get; set; }

          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string? ScontactPhone { get; set; }

          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string? ScontactEmail { get; set; }

          public DateTime? SopenDate { get; set; }
          public string? Status { get; set; }
          public DateTime? ClosureDate { get; set; }
     }
}