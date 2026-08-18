using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Data;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace SecurHR.Services.Implementations
{
     public class SystemSettingsService : ISystemSettingsService
     {
          private readonly SecurHRDbContext _context;
          private readonly IConfiguration _configuration;

          // Chemins vus depuis CHAQUE conteneur pour le même volume Docker partagé
          // (backup_data) : SQL Server y écrit via BACKUP DATABASE, l'API y lit
          // pour le téléchargement. Voir docker-compose.yml.
          private const string SqlServerBackupDir = "/var/opt/mssql/backup";
          private const string ApiBackupDir = "/app/backups";
          private const string DatabaseName = "SecuHR";

          public SystemSettingsService(SecurHRDbContext context, IConfiguration configuration)
          {
               _context = context;
               _configuration = configuration;
          }

          // ============================================
          // CONFIGURATION
          // ============================================

          public async Task<SystemConfigResponseDto> GetConfigAsync()
          {
               var config = await _context.SystemConfigs.FirstOrDefaultAsync();
               if (config == null)
               {
                    config = new SystemConfig();
                    await _context.SystemConfigs.AddAsync(config);
                    await _context.SaveChangesAsync();
               }
               return ToDto(config);
          }

          public async Task<SystemConfigResponseDto> UpdateConfigAsync(UpdateSystemConfigDto dto, string performedBy)
          {
               var config = await _context.SystemConfigs.FirstOrDefaultAsync();
               if (config == null)
               {
                    config = new SystemConfig();
                    await _context.SystemConfigs.AddAsync(config);
               }

               if (dto.OrganizationName != null) config.OrganizationName = dto.OrganizationName;
               if (dto.SystemLanguage != null) config.SystemLanguage = dto.SystemLanguage;
               if (dto.Timezone != null) config.Timezone = dto.Timezone;
               if (dto.DateFormat != null) config.DateFormat = dto.DateFormat;
               if (dto.CurrencySymbol != null) config.CurrencySymbol = dto.CurrencySymbol;
               if (dto.AutoBackupEnabled.HasValue) config.AutoBackupEnabled = dto.AutoBackupEnabled.Value;
               if (dto.AutoBackupInterval.HasValue) config.AutoBackupInterval = dto.AutoBackupInterval.Value;
               if (dto.SessionTimeout.HasValue) config.SessionTimeout = dto.SessionTimeout.Value;
               if (dto.MaxLoginAttempts.HasValue) config.MaxLoginAttempts = dto.MaxLoginAttempts.Value;
               if (dto.MaintenanceMode.HasValue) config.MaintenanceMode = dto.MaintenanceMode.Value;
               if (dto.MaintenanceMessage != null) config.MaintenanceMessage = dto.MaintenanceMessage;
               if (dto.PasswordPolicy != null)
               {
                    config.PasswordMinLength = dto.PasswordPolicy.MinLength;
                    config.PasswordRequireUppercase = dto.PasswordPolicy.RequireUppercase;
                    config.PasswordRequireNumbers = dto.PasswordPolicy.RequireNumbers;
                    config.PasswordRequireSpecialChars = dto.PasswordPolicy.RequireSpecialChars;
                    config.PasswordExpiryDays = dto.PasswordPolicy.ExpiryDays;
               }

               await _context.SaveChangesAsync();
               await LogAsync("Modification de la configuration système", performedBy, "", "success", "", "settings");

               return ToDto(config);
          }

          private static SystemConfigResponseDto ToDto(SystemConfig c) => new SystemConfigResponseDto
          {
               Id = c.Id,
               OrganizationName = c.OrganizationName,
               SystemLanguage = c.SystemLanguage,
               Timezone = c.Timezone,
               DateFormat = c.DateFormat,
               CurrencySymbol = c.CurrencySymbol,
               AutoBackupEnabled = c.AutoBackupEnabled,
               AutoBackupInterval = c.AutoBackupInterval,
               SessionTimeout = c.SessionTimeout,
               MaxLoginAttempts = c.MaxLoginAttempts,
               PasswordPolicy = new PasswordPolicyDto
               {
                    MinLength = c.PasswordMinLength,
                    RequireUppercase = c.PasswordRequireUppercase,
                    RequireNumbers = c.PasswordRequireNumbers,
                    RequireSpecialChars = c.PasswordRequireSpecialChars,
                    ExpiryDays = c.PasswordExpiryDays,
               },
               MaintenanceMode = c.MaintenanceMode,
               MaintenanceMessage = c.MaintenanceMessage,
               Version = "1.0.0",
               LastUpdated = c.UpdatedAt,
          };

          // ============================================
          // CLÉS API
          // ============================================

          public async Task<List<ApiKeyResponseDto>> GetApiKeysAsync()
          {
               var keys = await _context.ApiKeys.OrderByDescending(k => k.CreatedAt).ToListAsync();
               return keys.Select(k => ToDto(k, includeSecret: false)).ToList();
          }

          public async Task<ApiKeyResponseDto> CreateApiKeyAsync(CreateApiKeyDto dto, string performedBy)
          {
               var (publicKey, secret) = GenerateApiKeyPair();

               var entity = new ApiKey
               {
                    Name = dto.Name,
                    Description = dto.Description ?? "",
                    KeyValue = publicKey,
                    SecretHash = HashSecret(secret),
                    IsActive = true,
               };

               await _context.ApiKeys.AddAsync(entity);
               await _context.SaveChangesAsync();
               await LogAsync("Création d'une clé API", performedBy, $"Clé '{dto.Name}' créée", "success", "", "security");

               var response = ToDto(entity, includeSecret: false);
               response.Secret = secret; // uniquement ici, à la création
               return response;
          }

          public async Task<ApiKeyResponseDto> UpdateApiKeyAsync(int id, UpdateApiKeyDto dto)
          {
               var entity = await _context.ApiKeys.FindAsync(id);
               if (entity == null)
                    throw new KeyNotFoundException($"Clé API {id} non trouvée.");

               if (dto.Name != null) entity.Name = dto.Name;
               if (dto.Description != null) entity.Description = dto.Description;
               if (dto.IsActive.HasValue) entity.IsActive = dto.IsActive.Value;

               await _context.SaveChangesAsync();
               return ToDto(entity, includeSecret: false);
          }

          public async Task<bool> RevokeApiKeyAsync(int id, string performedBy)
          {
               var entity = await _context.ApiKeys.FindAsync(id);
               if (entity == null)
                    return false;

               _context.ApiKeys.Remove(entity);
               await _context.SaveChangesAsync();
               await LogAsync("Révocation d'une clé API", performedBy, $"Clé '{entity.Name}' révoquée", "success", "", "security");
               return true;
          }

          private static (string publicKey, string secret) GenerateApiKeyPair()
          {
               string RandomToken(int bytes)
               {
                    var buffer = RandomNumberGenerator.GetBytes(bytes);
                    return Convert.ToHexString(buffer).ToLowerInvariant();
               }
               return ($"shr_live_{RandomToken(16)}", RandomToken(32));
          }

          private static string HashSecret(string secret)
          {
               using var sha256 = SHA256.Create();
               var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(secret));
               return Convert.ToBase64String(hashedBytes);
          }

          private static ApiKeyResponseDto ToDto(ApiKey k, bool includeSecret) => new ApiKeyResponseDto
          {
               Id = k.Id,
               Name = k.Name,
               Key = k.KeyValue,
               Secret = includeSecret ? k.SecretHash : null,
               Description = k.Description,
               IsActive = k.IsActive,
               LastUsed = k.LastUsedAt,
               CreatedAt = k.CreatedAt,
               ExpiresAt = k.ExpiresAt,
          };

          // ============================================
          // SAUVEGARDES (BACKUP DATABASE / RESTORE DATABASE réels)
          // ============================================

          public async Task<List<BackupRecordResponseDto>> GetBackupsAsync()
          {
               var backups = await _context.BackupRecords.OrderByDescending(b => b.CreatedAt).ToListAsync();
               return backups.Select(ToDto).ToList();
          }

          public async Task<BackupRecordResponseDto> CreateBackupAsync(CreateBackupDto dto, string performedBy)
          {
               var fileName = $"{SanitizeFileName(dto.Name)}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.bak";
               var sqlServerPath = $"{SqlServerBackupDir}/{fileName}";
               var apiSidePath = Path.Combine(ApiBackupDir, fileName);

               var record = new BackupRecord
               {
                    Name = dto.Name,
                    Type = "manual",
                    FilePath = fileName,
                    CreatedBy = performedBy,
                    Status = "pending",
                    Notes = dto.Notes ?? "",
               };
               await _context.BackupRecords.AddAsync(record);
               await _context.SaveChangesAsync();

               try
               {
                    var sql = $"BACKUP DATABASE [{DatabaseName}] TO DISK = @path WITH FORMAT, INIT, NAME = @name";
                    await _context.Database.ExecuteSqlRawAsync(
                         sql,
                         new SqlParameter("@path", sqlServerPath),
                         new SqlParameter("@name", dto.Name));

                    record.Status = "completed";
                    if (File.Exists(apiSidePath))
                    {
                         record.SizeBytes = new FileInfo(apiSidePath).Length;
                    }
                    await LogAsync("Sauvegarde créée", performedBy, $"Sauvegarde '{dto.Name}' ({fileName})", "success", "", "system");
               }
               catch (Exception ex)
               {
                    record.Status = "failed";
                    record.Notes = $"{record.Notes} — Erreur: {ex.Message}".Trim(' ', '—');
                    await LogAsync("Sauvegarde échouée", performedBy, ex.Message, "failed", "", "system");
               }

               await _context.SaveChangesAsync();
               return ToDto(record);
          }

          public async Task<bool> RestoreBackupAsync(int id, string performedBy)
          {
               var record = await _context.BackupRecords.FindAsync(id);
               if (record == null || record.Status != "completed")
                    return false;

               var sqlServerPath = $"{SqlServerBackupDir}/{record.FilePath}";

               // On ne peut pas RESTORE la base à laquelle on est connecté : on ouvre
               // une connexion séparée sur 'master' pour reprendre la main dessus.
               var masterConnectionString = BuildConnectionString("master");
               await using var connection = new SqlConnection(masterConnectionString);
               await connection.OpenAsync();

               try
               {
                    await using (var cmdSingleUser = connection.CreateCommand())
                    {
                         cmdSingleUser.CommandText = $"ALTER DATABASE [{DatabaseName}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE";
                         cmdSingleUser.CommandTimeout = 60;
                         await cmdSingleUser.ExecuteNonQueryAsync();
                    }

                    await using (var cmdRestore = connection.CreateCommand())
                    {
                         cmdRestore.CommandText = $"RESTORE DATABASE [{DatabaseName}] FROM DISK = @path WITH REPLACE";
                         cmdRestore.CommandTimeout = 300;
                         cmdRestore.Parameters.AddWithValue("@path", sqlServerPath);
                         await cmdRestore.ExecuteNonQueryAsync();
                    }

                    await using (var cmdMultiUser = connection.CreateCommand())
                    {
                         cmdMultiUser.CommandText = $"ALTER DATABASE [{DatabaseName}] SET MULTI_USER";
                         cmdMultiUser.CommandTimeout = 60;
                         await cmdMultiUser.ExecuteNonQueryAsync();
                    }
               }
               catch
               {
                    // Toujours tenter de repasser en MULTI_USER même en cas d'échec du
                    // RESTORE, sinon la base reste verrouillée à un seul utilisateur.
                    try
                    {
                         await using var cmdRecover = connection.CreateCommand();
                         cmdRecover.CommandText = $"ALTER DATABASE [{DatabaseName}] SET MULTI_USER";
                         await cmdRecover.ExecuteNonQueryAsync();
                    }
                    catch { /* best effort */ }
                    throw;
               }

               await LogAsync("Restauration de sauvegarde", performedBy, $"Restauré depuis '{record.Name}'", "success", "", "system");
               return true;
          }

          public async Task<bool> DeleteBackupAsync(int id)
          {
               var record = await _context.BackupRecords.FindAsync(id);
               if (record == null)
                    return false;

               var apiSidePath = Path.Combine(ApiBackupDir, record.FilePath);
               if (File.Exists(apiSidePath))
               {
                    File.Delete(apiSidePath);
               }

               _context.BackupRecords.Remove(record);
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<(byte[] Content, string FileName)> DownloadBackupAsync(int id)
          {
               var record = await _context.BackupRecords.FindAsync(id);
               if (record == null)
                    throw new KeyNotFoundException($"Sauvegarde {id} non trouvée.");

               var apiSidePath = Path.Combine(ApiBackupDir, record.FilePath);
               if (!File.Exists(apiSidePath))
                    throw new FileNotFoundException("Le fichier de sauvegarde est introuvable sur le disque.");

               var bytes = await File.ReadAllBytesAsync(apiSidePath);
               return (bytes, record.FilePath);
          }

          private string BuildConnectionString(string database)
          {
               var baseConnectionString = _configuration.GetConnectionString("DefaultConnection");
               var builder = new SqlConnectionStringBuilder(baseConnectionString)
               {
                    InitialCatalog = database
               };
               return builder.ConnectionString;
          }

          private static string SanitizeFileName(string name)
          {
               var invalid = Path.GetInvalidFileNameChars();
               var sanitized = new string(name.Where(c => !invalid.Contains(c) && c != ' ').ToArray());
               return string.IsNullOrWhiteSpace(sanitized) ? "backup" : sanitized;
          }

          private static BackupRecordResponseDto ToDto(BackupRecord b) => new BackupRecordResponseDto
          {
               Id = b.Id,
               Name = b.Name,
               Type = b.Type,
               Size = FormatBytes(b.SizeBytes),
               CreatedAt = b.CreatedAt,
               CreatedBy = b.CreatedBy,
               Status = b.Status,
               Notes = b.Notes,
          };

          private static string FormatBytes(long bytes)
          {
               if (bytes <= 0) return "0 B";
               string[] units = { "B", "KB", "MB", "GB" };
               double size = bytes;
               int unitIndex = 0;
               while (size >= 1024 && unitIndex < units.Length - 1)
               {
                    size /= 1024;
                    unitIndex++;
               }
               return $"{size:0.#} {units[unitIndex]}";
          }

          // ============================================
          // JOURNAL D'AUDIT
          // ============================================

          public async Task<List<AuditLogResponseDto>> GetAuditLogsAsync(string category, int limit, int offset)
          {
               var query = _context.AuditLogs.AsQueryable();
               if (!string.IsNullOrEmpty(category))
                    query = query.Where(a => a.Category == category);

               var logs = await query
                    .OrderByDescending(a => a.CreatedAt)
                    .Skip(offset)
                    .Take(limit <= 0 ? 100 : limit)
                    .ToListAsync();

               return logs.Select(ToDto).ToList();
          }

          public async Task<byte[]> ExportAuditLogsAsync()
          {
               var logs = await _context.AuditLogs.OrderByDescending(a => a.CreatedAt).ToListAsync();
               var sb = new StringBuilder();
               sb.AppendLine("Id,Action,PerformedBy,Timestamp,Status,Category,IpAddress,Details");
               foreach (var log in logs)
               {
                    sb.AppendLine($"{log.Id},\"{log.Action}\",{log.PerformedBy},{log.CreatedAt:O},{log.Status},{log.Category},{log.IpAddress},\"{log.Details.Replace("\"", "'")}\"");
               }
               return Encoding.UTF8.GetBytes(sb.ToString());
          }

          public async Task LogAsync(string action, string performedBy, string details, string status, string ipAddress, string category)
          {
               var entry = new AuditLog
               {
                    Action = action,
                    PerformedBy = performedBy ?? "",
                    Details = details ?? "",
                    Status = status ?? "success",
                    IpAddress = ipAddress ?? "",
                    Category = category ?? "system",
               };
               await _context.AuditLogs.AddAsync(entry);
               await _context.SaveChangesAsync();
          }

          private static AuditLogResponseDto ToDto(AuditLog a) => new AuditLogResponseDto
          {
               Id = a.Id,
               Action = a.Action,
               PerformedBy = a.PerformedBy,
               Timestamp = a.CreatedAt,
               Details = a.Details,
               Status = a.Status,
               IpAddress = a.IpAddress,
               Category = a.Category,
          };

          // ============================================
          // MAINTENANCE
          // ============================================

          public async Task<List<MaintenanceTaskResponseDto>> GetMaintenanceTasksAsync()
          {
               var tasks = await _context.MaintenanceTasks.OrderByDescending(t => t.CreatedAt).ToListAsync();
               return tasks.Select(ToDto).ToList();
          }

          public async Task<MaintenanceTaskResponseDto> ScheduleMaintenanceAsync(ScheduleMaintenanceDto dto)
          {
               var task = new MaintenanceTask
               {
                    Name = dto.Name,
                    Status = "pending",
                    ScheduledAt = dto.ScheduledAt,
               };
               await _context.MaintenanceTasks.AddAsync(task);
               await _context.SaveChangesAsync();
               return ToDto(task);
          }

          // Exécution synchrone et réelle (pas de file d'attente en tâche de fond) :
          // nettoie les jetons de réinitialisation de mot de passe expirés. C'est
          // l'unique opération de maintenance implémentée pour l'instant - le
          // catalogue peut être étendu avec d'autres opérations réelles plus tard.
          public async Task<MaintenanceTaskResponseDto> RunMaintenanceTaskAsync(int id)
          {
               var task = await _context.MaintenanceTasks.FindAsync(id);
               if (task == null)
                    throw new KeyNotFoundException($"Tâche de maintenance {id} non trouvée.");

               task.Status = "running";
               task.StartedAt = DateTime.UtcNow;
               task.Progress = 10;
               await _context.SaveChangesAsync();

               try
               {
                    var expiredTokens = await _context.PasswordResetTokens
                         .Where(t => t.Expiration < DateTime.UtcNow)
                         .ToListAsync();
                    _context.PasswordResetTokens.RemoveRange(expiredTokens);
                    await _context.SaveChangesAsync();

                    task.Progress = 100;
                    task.Status = "completed";
                    task.Description = $"{expiredTokens.Count} jeton(s) de réinitialisation expiré(s) supprimé(s).";
                    task.CompletedAt = DateTime.UtcNow;
               }
               catch (Exception ex)
               {
                    task.Status = "failed";
                    task.Description = ex.Message;
               }

               await _context.SaveChangesAsync();
               return ToDto(task);
          }

          public async Task<MaintenanceTaskResponseDto> GetMaintenanceTaskStatusAsync(int id)
          {
               var task = await _context.MaintenanceTasks.FindAsync(id);
               if (task == null)
                    throw new KeyNotFoundException($"Tâche de maintenance {id} non trouvée.");
               return ToDto(task);
          }

          private static MaintenanceTaskResponseDto ToDto(MaintenanceTask t) => new MaintenanceTaskResponseDto
          {
               Id = t.Id,
               Name = t.Name,
               Description = t.Description,
               Status = t.Status,
               Progress = t.Progress,
               ScheduledAt = t.ScheduledAt,
               StartedAt = t.StartedAt,
               CompletedAt = t.CompletedAt,
          };

          // ============================================
          // SANTÉ SYSTÈME
          // ============================================

          public async Task<SystemHealthResponseDto> GetSystemHealthAsync()
          {
               double diskUsage = 0;
               try
               {
                    var drive = new DriveInfo("/");
                    diskUsage = 100.0 * (1 - (double)drive.AvailableFreeSpace / drive.TotalSize);
               }
               catch { /* environnement sans info disque disponible */ }

               double memoryUsage = 0;
               try
               {
                    var gcInfo = GC.GetGCMemoryInfo();
                    var processMemory = Environment.WorkingSet;
                    if (gcInfo.TotalAvailableMemoryBytes > 0)
                         memoryUsage = 100.0 * processMemory / gcInfo.TotalAvailableMemoryBytes;
               }
               catch { /* best effort */ }

               string databaseSize = "N/A";
               int activeConnections = 0;
               try
               {
                    var sizeResult = await _context.Database
                         .SqlQueryRaw<decimal>("SELECT CAST(SUM(size) * 8.0 / 1024 AS decimal(18,2)) AS Value FROM sys.master_files WHERE database_id = DB_ID()")
                         .ToListAsync();
                    if (sizeResult.Count > 0)
                         databaseSize = $"{sizeResult[0]:0.#} MB";

                    var connResult = await _context.Database
                         .SqlQueryRaw<int>("SELECT CAST(COUNT(*) AS int) AS Value FROM sys.dm_exec_sessions WHERE database_id = DB_ID() AND is_user_process = 1")
                         .ToListAsync();
                    if (connResult.Count > 0)
                         activeConnections = connResult[0];
               }
               catch { /* best effort */ }

               var lastBackup = await _context.BackupRecords
                    .Where(b => b.Status == "completed")
                    .OrderByDescending(b => b.CreatedAt)
                    .Select(b => (DateTime?)b.CreatedAt)
                    .FirstOrDefaultAsync();

               var status = "healthy";
               if (diskUsage > 90 || memoryUsage > 90) status = "critical";
               else if (diskUsage > 75 || memoryUsage > 75) status = "warning";

               return new SystemHealthResponseDto
               {
                    Status = status,
                    DiskUsage = Math.Round(diskUsage, 1),
                    MemoryUsage = Math.Round(memoryUsage, 1),
                    DatabaseSize = databaseSize,
                    LastBackup = lastBackup?.ToString("O") ?? "Aucune",
                    ActiveConnections = activeConnections,
               };
          }
     }
}
