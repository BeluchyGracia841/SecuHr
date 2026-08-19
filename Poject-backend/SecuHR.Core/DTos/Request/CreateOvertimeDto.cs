using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateOvertimeDto : BaseRequestDto
     {
          [Required(ErrorMessage = "L'abréviation est requise")]
          [StringLength(3, ErrorMessage = "L'abréviation doit avoir 3 caractères")]
          public string OtAbrev { get; set; }

          [Required(ErrorMessage = "La description est requise")]
          [StringLength(30, ErrorMessage = "La description ne peut pas dépasser 30 caractères")]
          public string OtDesc { get; set; }

          [Required(ErrorMessage = "Le(s) horaire(s) est/sont requis")]
          [StringLength(255, ErrorMessage = "La liste des horaires ne peut pas dépasser 255 caractères")]
          public string ScheduleName { get; set; } // Concaténation des horaires

          [Required(ErrorMessage = "La fréquence est requise")]
          public string OtFreq { get; set; } // "chaque jour" ou "chaque semaine"

          [Required(ErrorMessage = "Le nombre d'heures est requis")]
          public int OtAppTime { get; set; }

          public decimal OtRate { get; set; } = 1.0m;

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string? OtComment { get; set; }
     }
}