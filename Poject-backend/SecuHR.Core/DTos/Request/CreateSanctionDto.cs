using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateSanctionDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code est requis")]
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string SancCode { get; set; }

          [Required(ErrorMessage = "Le nom de la sanction est requis")]
          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string SancName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? SancDescrip { get; set; }

          public decimal SancValue { get; set; } = 0;
     }
}