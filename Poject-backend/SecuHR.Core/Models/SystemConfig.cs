using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     // Ligne unique de configuration système (Id toujours = 1).
     [Table("system_config")]
     public class SystemConfig : BaseEntity
     {
          [Key]
          public int Id { get; set; }

          [StringLength(120)]
          public string OrganizationName { get; set; } = "SecuHR";

          [StringLength(2)]
          public string SystemLanguage { get; set; } = "fr";

          [StringLength(60)]
          public string Timezone { get; set; } = "America/Port-au-Prince";

          [StringLength(20)]
          public string DateFormat { get; set; } = "dd/MM/yyyy";

          [StringLength(5)]
          public string CurrencySymbol { get; set; } = "$";

          public bool AutoBackupEnabled { get; set; } = false;
          public int AutoBackupInterval { get; set; } = 7;
          public int SessionTimeout { get; set; } = 60;
          public int MaxLoginAttempts { get; set; } = 5;

          public int PasswordMinLength { get; set; } = 8;
          public bool PasswordRequireUppercase { get; set; } = true;
          public bool PasswordRequireNumbers { get; set; } = true;
          public bool PasswordRequireSpecialChars { get; set; } = false;
          public int PasswordExpiryDays { get; set; } = 90;

          public bool MaintenanceMode { get; set; } = false;

          [StringLength(255)]
          public string MaintenanceMessage { get; set; } = "";
     }
}
