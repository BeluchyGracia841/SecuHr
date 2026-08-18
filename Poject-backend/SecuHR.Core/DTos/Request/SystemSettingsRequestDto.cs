using System;
using System.ComponentModel.DataAnnotations;
using SecurHR.Core.DTOs.Responses;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateSystemConfigDto
     {
          [StringLength(120)]
          public string? OrganizationName { get; set; }

          [StringLength(2)]
          public string? SystemLanguage { get; set; }

          [StringLength(60)]
          public string? Timezone { get; set; }

          [StringLength(20)]
          public string? DateFormat { get; set; }

          [StringLength(5)]
          public string? CurrencySymbol { get; set; }

          public bool? AutoBackupEnabled { get; set; }
          public int? AutoBackupInterval { get; set; }
          public int? SessionTimeout { get; set; }
          public int? MaxLoginAttempts { get; set; }
          public PasswordPolicyDto? PasswordPolicy { get; set; }
          public bool? MaintenanceMode { get; set; }

          [StringLength(255)]
          public string? MaintenanceMessage { get; set; }
     }

     public class CreateApiKeyDto
     {
          [Required(ErrorMessage = "Le nom de la clé est requis")]
          [StringLength(80)]
          public string Name { get; set; }

          [StringLength(255)]
          public string? Description { get; set; }
     }

     public class UpdateApiKeyDto
     {
          [StringLength(80)]
          public string? Name { get; set; }

          [StringLength(255)]
          public string? Description { get; set; }

          public bool? IsActive { get; set; }
     }

     public class CreateBackupDto
     {
          [Required(ErrorMessage = "Le nom de la sauvegarde est requis")]
          [StringLength(120)]
          public string Name { get; set; }

          [StringLength(500)]
          public string? Notes { get; set; }
     }

     public class ScheduleMaintenanceDto
     {
          [Required(ErrorMessage = "Le nom de la tâche est requis")]
          [StringLength(120)]
          public string Name { get; set; }

          [Required(ErrorMessage = "La date planifiée est requise")]
          public DateTime ScheduledAt { get; set; }
     }
}
