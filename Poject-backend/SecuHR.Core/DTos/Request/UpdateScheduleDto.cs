using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateScheduleDto
     {
          [StringLength(30, ErrorMessage = "Le nom ne peut pas dépasser 30 caractères")]
          public string? SchedName { get; set; }

          [StringLength(6, ErrorMessage = "L'abréviation ne peut pas dépasser 6 caractères")]
          public string? SchedAbrev { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? SchedDescrip { get; set; }

          public int? StartDayInitial { get; set; }
          public TimeSpan? SchedStartTime { get; set; }
          public int? EndDayInitial { get; set; }
          public TimeSpan? SchedEndTime { get; set; }
          public string? OvertimeStatus { get; set; }
          public string? OvertimeMethod { get; set; }
          public int? OvertimeStartHour { get; set; }
     }
}