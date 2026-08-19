using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateStationDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code du poste est requis")]
          [StringLength(6, ErrorMessage = "Le code doit avoir 6 caractères")]
          public string Scode { get; set; }

          [Required(ErrorMessage = "Le nom du poste est requis")]
          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string Sname { get; set; }

          [Required(ErrorMessage = "Le nom du contact est requis")]
          [StringLength(60, ErrorMessage = "Le nom ne peut pas dépasser 60 caractères")]
          public string ScontactName { get; set; }

          [Required(ErrorMessage = "Le titre du contact est requis")]
          [StringLength(40, ErrorMessage = "Le titre ne peut pas dépasser 40 caractères")]
          public string ScontactTitle { get; set; }

          [Required(ErrorMessage = "Le téléphone du contact est requis")]
          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string ScontactPhone { get; set; }

          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string? ScontactEmail { get; set; }

          [Required(ErrorMessage = "La date d'ouverture est requise")]
          public DateTime SopenDate { get; set; }

          public int? SaddressCode { get; set; }

          public string Status { get; set; } = "Actif";

          public DateTime? ClosureDate { get; set; }
     }
}