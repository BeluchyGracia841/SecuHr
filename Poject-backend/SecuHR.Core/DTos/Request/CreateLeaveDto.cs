using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateLeaveDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code est requis")]
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string LvCode { get; set; }

          [Required(ErrorMessage = "Le nom du congé est requis")]
          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string LvName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? LvDescrip { get; set; }

          [Required(ErrorMessage = "La durée est requise")]
          public int LvDuration { get; set; }

          [Required(ErrorMessage = "Le terme de paiement est requis")]
          public string LvPmtTerm { get; set; } // "Payé" ou "Non-payé"

          public int LvCumulent { get; set; } = 0;
     }
}