using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateVehicleDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le VIN est requis")]
          [StringLength(17, ErrorMessage = "Le VIN doit avoir 17 caractères")]
          public string VhVin { get; set; }

          [Required(ErrorMessage = "Le numéro de moteur est requis")]
          [StringLength(8, ErrorMessage = "Le numéro de moteur ne peut pas dépasser 8 caractères")]
          public string VhEngineserie { get; set; }

          [Required(ErrorMessage = "La marque est requise")]
          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string VhMark { get; set; }

          [Required(ErrorMessage = "Le modèle est requis")]
          [StringLength(20, ErrorMessage = "Le modèle ne peut pas dépasser 20 caractères")]
          public string VhModel { get; set; }

          [Required(ErrorMessage = "L'année est requise")]
          [Range(1900, 2100, ErrorMessage = "L'année doit être entre 1900 et 2100")]
          public int VhYear { get; set; }

          [Required(ErrorMessage = "La puissance est requise")]
          [StringLength(10, ErrorMessage = "La puissance ne peut pas dépasser 10 caractères")]
          public string VhPower { get; set; }

          [Required(ErrorMessage = "Le type est requis")]
          public string VhType { get; set; }

          [Required(ErrorMessage = "La couleur est requise")]
          [StringLength(15, ErrorMessage = "La couleur ne peut pas dépasser 15 caractères")]
          public string VhColor { get; set; }

          public string VhCondition { get; set; } = "Excellent";
          public string VhStatus { get; set; } = "En stock";
     }
}