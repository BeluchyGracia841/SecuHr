using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateSanctionDto
     {
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string? SancCode { get; set; }

          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string? SancName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? SancDescrip { get; set; }

          public decimal? SancValue { get; set; }
     }
}