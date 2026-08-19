using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEquipmentDto
     {
          [StringLength(22, ErrorMessage = "Le numéro de série ne peut pas dépasser 22 caractères")]
          public string? EqSerie { get; set; }

          [StringLength(20, ErrorMessage = "La marque ne peut pas dépasser 20 caractères")]
          public string? EqMark { get; set; }

          [StringLength(30, ErrorMessage = "Le modèle ne peut pas dépasser 30 caractères")]
          public string? EqModel { get; set; }

          public string? EqType { get; set; }

          [StringLength(10, ErrorMessage = "La référence ne peut pas dépasser 10 caractères")]
          public string? EqRef { get; set; }

          public string? EqCondition { get; set; }
          public string? EqStatus { get; set; }
     }
}