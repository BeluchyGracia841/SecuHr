using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateOvertimeDto
     {
          [StringLength(3, ErrorMessage = "L'abréviation doit avoir 3 caractères")]
          public string? OtAbrev { get; set; }

          [StringLength(30, ErrorMessage = "La description ne peut pas dépasser 30 caractères")]
          public string? OtDesc { get; set; }

          [StringLength(255, ErrorMessage = "La liste des horaires ne peut pas dépasser 255 caractères")]
          public string? ScheduleName { get; set; }

          public string? OtFreq { get; set; }
          public int? OtAppTime { get; set; }
          public decimal? OtRate { get; set; }

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string? OtComment { get; set; }
     }
}