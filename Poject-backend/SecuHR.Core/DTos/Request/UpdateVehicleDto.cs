using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateVehicleDto
     {
          [StringLength(17, ErrorMessage = "Le VIN doit avoir 17 caractères")]
          public string? VhVin { get; set; }

          [StringLength(8, ErrorMessage = "Le numéro de moteur ne peut pas dépasser 8 caractères")]
          public string? VhEngineserie { get; set; }

          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string? VhMark { get; set; }

          [StringLength(20, ErrorMessage = "Le modèle ne peut pas dépasser 20 caractères")]
          public string? VhModel { get; set; }

          [Range(1900, 2100, ErrorMessage = "L'année doit être entre 1900 et 2100")]
          public int? VhYear { get; set; }

          [StringLength(10, ErrorMessage = "La puissance ne peut pas dépasser 10 caractères")]
          public string? VhPower { get; set; }

          public string? VhType { get; set; }

          [StringLength(15, ErrorMessage = "La couleur ne peut pas dépasser 15 caractères")]
          public string? VhColor { get; set; }

          public string? VhCondition { get; set; }
          public string? VhStatus { get; set; }
     }
}