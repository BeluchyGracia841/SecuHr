using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateMaterialDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le type est requis")]
          [StringLength(50, ErrorMessage = "Le type ne peut pas dépasser 50 caractères")]
          public string MatType { get; set; }

          [Required(ErrorMessage = "L'emballage est requis")]
          [StringLength(20, ErrorMessage = "L'emballage ne peut pas dépasser 20 caractères")]
          public string MatPackage { get; set; }

          public string MatCondition { get; set; } = "Excellent";
          public string MatStatus { get; set; } = "En stock";
     }
}