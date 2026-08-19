using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEquipmentDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le numéro de série est requis")]
          [StringLength(22, ErrorMessage = "Le numéro de série ne peut pas dépasser 22 caractères")]
          public string EqSerie { get; set; }

          [Required(ErrorMessage = "La marque est requise")]
          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string EqMark { get; set; }

          [Required(ErrorMessage = "Le modèle est requis")]
          [StringLength(30, ErrorMessage = "Le modèle ne peut pas dépasser 30 caractères")]
          public string EqModel { get; set; }

          [Required(ErrorMessage = "Le type est requis")]
          public string EqType { get; set; } // Téléphone, Radio, etc.

          [StringLength(10, ErrorMessage = "La référence ne peut pas dépasser 10 caractères")]
          public string? EqRef { get; set; }

          public string EqCondition { get; set; } = "Excellent";
          public string EqStatus { get; set; } = "En stock";
     }
}