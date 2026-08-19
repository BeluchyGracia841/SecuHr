using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateApplicantDto
     {
          [StringLength(6, ErrorMessage = "Le code doit avoir 6 caractères")]
          public string? ApCode { get; set; }

          [StringLength(60, ErrorMessage = "Le prénom ne peut pas dépasser 60 caractères")]
          public string? ApFirstname { get; set; }

          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string? ApLastname { get; set; }

          public decimal? ApHeight { get; set; }
          public decimal? ApWeight { get; set; }
          public string? ApTraining { get; set; }
          public string? ApplicationStatus { get; set; }

          [StringLength(80, ErrorMessage = "Le commentaire ne peut pas dépasser 80 caractères")]
          public string? StatusComment { get; set; }
     }
}