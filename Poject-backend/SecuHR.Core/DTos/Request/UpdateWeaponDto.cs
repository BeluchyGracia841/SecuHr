using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateWeaponDto
     {
          [StringLength(20, ErrorMessage = "Le numéro de série ne peut pas dépasser 20 caractères")]
          public string? WpSerie { get; set; }

          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string? WpMark { get; set; }

          [StringLength(20, ErrorMessage = "Le modèle ne peut pas dépasser 20 caractères")]
          public string? WpModel { get; set; }

          [StringLength(20, ErrorMessage = "Le calibre ne peut pas dépasser 20 caractères")]
          public string? WpCaliber { get; set; }

          public string? WpType { get; set; }
          public string? WpCondition { get; set; }
          public string? WpStatus { get; set; }
     }
}