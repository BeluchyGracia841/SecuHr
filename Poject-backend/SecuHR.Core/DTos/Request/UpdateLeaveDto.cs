using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateLeaveDto
     {
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string? LvCode { get; set; }

          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string? LvName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? LvDescrip { get; set; }

          public int? LvDuration { get; set; }
          public string? LvPmtTerm { get; set; }
          public int? LvCumulent { get; set; }
     }
}