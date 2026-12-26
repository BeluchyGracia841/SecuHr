using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class PasswordPolicyDto
     {
          public int MinLength { get; set; }
          public bool RequireUppercase { get; set; }
          public bool RequireNumbers { get; set; }
          public bool RequireSpecialChars { get; set; }
          public int ExpiryDays { get; set; }
     }

     public class SystemConfigResponseDto
     {
          public int Id { get; set; }
          public string OrganizationName { get; set; }
          public string SystemLanguage { get; set; }
          public string Timezone { get; set; }
          public string DateFormat { get; set; }
          public string CurrencySymbol { get; set; }
          public bool AutoBackupEnabled { get; set; }
          public int AutoBackupInterval { get; set; }
          public int SessionTimeout { get; set; }
          public int MaxLoginAttempts { get; set; }
          public PasswordPolicyDto PasswordPolicy { get; set; }
          public bool MaintenanceMode { get; set; }
          public string MaintenanceMessage { get; set; }
          public string Version { get; set; }
          public DateTime LastUpdated { get; set; }
     }

     public class ApiKeyResponseDto
     {
          public int Id { get; set; }
          public string Name { get; set; }
          public string Key { get; set; }
          // Uniquement renseigné dans la réponse de création - jamais renvoyé ensuite.
          public string Secret { get; set; }
          public string Description { get; set; }
          public bool IsActive { get; set; }
          public DateTime? LastUsed { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime? ExpiresAt { get; set; }
     }

     public class BackupRecordResponseDto
     {
          public int Id { get; set; }
          public string Name { get; set; }
          public string Type { get; set; }
          public string Size { get; set; }
          public DateTime CreatedAt { get; set; }
          public string CreatedBy { get; set; }
          public string Status { get; set; }
          public string Notes { get; set; }
     }

     public class AuditLogResponseDto
     {
          public string Browser { get; set; } = "";
          public string OperatingSystem { get; set; } = "";
          public int Id { get; set; }
          public string Action { get; set; }
          public string PerformedBy { get; set; }
          public DateTime Timestamp { get; set; }
          public string Details { get; set; }
          public string Status { get; set; }
          public string IpAddress { get; set; }
          public string Category { get; set; }
     }

     public class MaintenanceTaskResponseDto
     {
          public int Id { get; set; }
          public string Name { get; set; }
          public string Description { get; set; }
          public string Status { get; set; }
          public int Progress { get; set; }
          public DateTime? ScheduledAt { get; set; }
          public DateTime? StartedAt { get; set; }
          public DateTime? CompletedAt { get; set; }
     }

     public class SystemHealthResponseDto
     {
          /// <summary>Temps de réponse de la base, en millisecondes.</summary>
          public double ResponseTimeMs { get; set; }
          public bool Connected { get; set; }
          public int HttpStatus { get; set; }
          /// <summary>Depuis combien d'heures l'API tourne sans interruption.</summary>
          public double UptimeHours { get; set; }
          public double AllocatedSpaceMb { get; set; }
          public double UsedSpaceMb { get; set; }
          public double SpaceUsage { get; set; }
          public string Status { get; set; } // "healthy" | "warning" | "critical"
          public double DiskUsage { get; set; }
          public double MemoryUsage { get; set; }
          public string DatabaseSize { get; set; }
          public string LastBackup { get; set; }
          public int ActiveConnections { get; set; }
     }
}
