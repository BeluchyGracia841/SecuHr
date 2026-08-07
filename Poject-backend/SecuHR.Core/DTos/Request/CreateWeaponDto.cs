using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateWeaponDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le numéro de série est requis")]
          [StringLength(20, ErrorMessage = "Le numéro de série ne peut pas dépasser 20 caractères")]
          public string WpSerie { get; set; }

          [Required(ErrorMessage = "La marque est requise")]
          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string WpMark { get; set; }

          [Required(ErrorMessage = "Le modèle est requis")]
          [StringLength(20, ErrorMessage = "Le modèle ne peut pas dépasser 20 caractères")]
          public string WpModel { get; set; }

          [Required(ErrorMessage = "Le calibre est requis")]
          [StringLength(20, ErrorMessage = "Le calibre ne peut pas dépasser 20 caractères")]
          public string WpCaliber { get; set; }

          [Required(ErrorMessage = "Le type est requis")]
          public string WpType { get; set; } // Pistolet, Revolver, etc.

          public string WpCondition { get; set; } = "Excellent";
          public string WpStatus { get; set; } = "En stock";
     }
}