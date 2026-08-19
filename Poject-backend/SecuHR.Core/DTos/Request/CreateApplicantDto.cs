using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateApplicantDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code de l'aspirant est requis")]
          [StringLength(6, ErrorMessage = "Le code doit avoir 6 caractères")]
          public string ApCode { get; set; }

          [Required(ErrorMessage = "Le prénom est requis")]
          [StringLength(60, ErrorMessage = "Le prénom ne peut pas dépasser 60 caractères")]
          public string ApFirstname { get; set; }

          [Required(ErrorMessage = "Le nom est requis")]
          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string ApLastname { get; set; }

          public decimal? ApHeight { get; set; }

          public decimal? ApWeight { get; set; }

          [Required(ErrorMessage = "La formation est requise")]
          public string ApTraining { get; set; } // "Qualifié" ou "À former"

          public string ApplicationStatus { get; set; } = "Éligible";

          [StringLength(80, ErrorMessage = "Le commentaire ne peut pas dépasser 80 caractères")]
          public string? StatusComment { get; set; }

          public int? AddressCode { get; set; }
     }
}