using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateMunitionDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le calibre est requis")]
          [StringLength(20, ErrorMessage = "Le calibre ne peut pas dépasser 20 caractères")]
          public string MntCaliber { get; set; }

          [Required(ErrorMessage = "L'emballage est requis")]
          [StringLength(20, ErrorMessage = "L'emballage ne peut pas dépasser 20 caractères")]
          public string MntPackage { get; set; }

          public string MntCondition { get; set; } = "Excellent";
          public string MntStatus { get; set; } = "En stock";
     }
}