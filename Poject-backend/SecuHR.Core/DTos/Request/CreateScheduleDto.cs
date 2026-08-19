using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateScheduleDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le nom de l'horaire est requis")]
          [StringLength(30, ErrorMessage = "Le nom ne peut pas dépasser 30 caractères")]
          public string SchedName { get; set; }

          [Required(ErrorMessage = "L'abréviation est requise")]
          [StringLength(6, ErrorMessage = "L'abréviation ne peut pas dépasser 6 caractères")]
          public string SchedAbrev { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? SchedDescrip { get; set; }

          public int StartDayInitial { get; set; } = 0;

          [Required(ErrorMessage = "L'heure de début est requise")]
          public TimeSpan SchedStartTime { get; set; }

          public int EndDayInitial { get; set; } = 0;

          [Required(ErrorMessage = "L'heure de fin est requise")]
          public TimeSpan SchedEndTime { get; set; }

          public string OvertimeStatus { get; set; } = "Applicable";

          public string OvertimeMethod { get; set; } = "Journalier";

          public int OvertimeStartHour { get; set; } = 0;
     }
}