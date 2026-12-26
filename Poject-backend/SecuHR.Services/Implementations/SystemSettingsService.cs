using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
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

          private readonly ICurrentUser _user;

          public SystemSettingsService(SecurHRDbContext context, IConfiguration configuration, ICurrentUser user)
          {
               _context = context;
               _configuration = configuration;
               _user = user;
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
               // Le contenu n'est pas chargé : une liste n'a pas à ramener les fichiers.
               var backups = await _context.BackupRecords.OrderByDescending(b => b.CreatedAt)
                    .Select(b => new BackupRecord
                    {
                         Id = b.Id, Name = b.Name, Type = b.Type, SizeBytes = b.SizeBytes, CreatedAt = b.CreatedAt,
                         CreatedBy = b.CreatedBy, Status = b.Status, Notes = b.Notes
                    }).ToListAsync();
               return backups.Select(ToDto).ToList();
          }

          private string SigningKey => _configuration["Jwt:Secret"] ?? "";

          public async Task<BackupRecordResponseDto> CreateBackupAsync(CreateBackupDto dto, string performedBy)
          {
               var script = await DatabaseDump.CreateAsync(_context, SigningKey);
               var record = new BackupRecord
               {
                    Name = dto.Name,
                    Type = "manual",
                    FilePath = $"{SanitizeFileName(dto.Name)}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.sql",
                    SizeBytes = script.Length,
                    Content = DatabaseDump.Compress(script),
                    CreatedBy = performedBy,
                    Status = "completed",
                    Notes = dto.Notes ?? "",
               };
               _context.BackupRecords.Add(record);
               await _context.SaveChangesAsync();
               await LogAsync("Sauvegarde créée", performedBy, $"Sauvegarde '{dto.Name}' ({record.FilePath})", "success", "", "system");
               return ToDto(record);
          }

          public async Task RestoreFileAsync(byte[] file, string performedBy)
          {
               await DatabaseDump.RestoreAsync(_context, file, SigningKey);
               await LogAsync("Restauration de sauvegarde", performedBy, "Restauré depuis un fichier", "success", "", "system");
          }

          public async Task<bool> RestoreBackupAsync(int id, string performedBy)
          {
               var record = await _context.BackupRecords.FindAsync(id);
               if (record == null || record.Status != "completed")
                    return false;

               if (record.Content != null)
               {
                    await DatabaseDump.RestoreAsync(_context, DatabaseDump.Decompress(record.Content), SigningKey);
                    await LogAsync("Restauration de sauvegarde", performedBy, $"Restauré depuis '{record.Name}'", "success", "", "system");
                    return true;
               }

               // Ancienne sauvegarde .bak, sur le volume partagé avec le conteneur SQL.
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

               if (record.Content != null)
                    return (DatabaseDump.Decompress(record.Content), record.FilePath);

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

          public const int AuditDays = 90;

          private IQueryable<AuditLog> AuditQuery(string category, string user, string evt)
          {
               var since = DateTime.UtcNow.AddDays(-AuditDays);
               return _context.AuditLogs
                    .Where(a => a.CreatedAt >= since &&
                                (category == "" || a.Category == category) &&
                                (user == "" || a.PerformedBy.Contains(user)) &&
                                (evt == "" || a.Action.Contains(evt)))
                    .OrderByDescending(a => a.CreatedAt);
          }

          public async Task<List<AuditLogResponseDto>> GetAuditLogsAsync(string category, int limit, int offset, string user = "", string evt = "")
          {
               var logs = await AuditQuery(category, user, evt)
                    .Skip(Math.Max(0, offset)).Take(limit <= 0 ? 100 : Math.Min(limit, 1000)).ToListAsync();
               return logs.Select(ToDto).ToList();
          }

          public async Task<byte[]> ExportAuditLogsAsync()
          {
               // Un texte qui commence par = + - ou @ serait lu comme une formule par Excel.
               static string Cell(string value) =>
                    $"\"{(value.Length > 0 && "=+-@".Contains(value[0]) ? "'" : "")}{value.Replace("\"", "\"\"")}\"";

               var sb = new StringBuilder("Date;Utilisateur;Événement;Description;Statut;Adresse IP;Navigateur;Système\n");
               foreach (var a in await AuditQuery("", "", "").ToListAsync())
                    sb.AppendJoin(';', new[] { a.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"), a.PerformedBy, a.Action, a.Details, a.Status, a.IpAddress, a.Browser, a.OperatingSystem }.Select(Cell)).Append('\n');
               return [.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(sb.ToString())];
          }

          public async Task LogAsync(string action, string performedBy, string details, string status, string ipAddress, string category)
          {
               static string Short(string? value, int max) => value == null ? "" : value.Length <= max ? value : value[..max];
               var agent = _user.UserAgent;

               _context.AuditLogs.Add(new AuditLog
               {
                    Action = Short(action, 100),
                    PerformedBy = Short(performedBy, 100),
                    Details = Short(details, 500),
                    Status = status ?? "success",
                    IpAddress = string.IsNullOrEmpty(ipAddress) ? _user.IpAddress : ipAddress,
                    Category = category ?? "system",
                    // L'ordre compte : Edge et Opera se présentent aussi comme Chrome.
                    Browser = Identify(agent, ("Edg", "Edge"), ("OPR", "Opera"), ("Firefox", "Firefox"), ("Chrome", "Chrome"), ("Safari", "Safari")),
                    OperatingSystem = Identify(agent, ("Windows", "Windows"), ("Android", "Android"), ("iPhone", "iOS"), ("iPad", "iOS"), ("Mac OS", "macOS"), ("Linux", "Linux"))
               });
               await _context.SaveChangesAsync();
          }

          private static string Identify(string agent, params (string Mark, string Name)[] known) =>
               known.FirstOrDefault(k => agent.Contains(k.Mark)).Name ?? "Autre";

          private static AuditLogResponseDto ToDto(AuditLog a) => new AuditLogResponseDto
          {
               Id = a.Id,
               Action = a.Action,
               PerformedBy = a.PerformedBy,
               Timestamp = a.CreatedAt,
               Details = a.Details,
               Status = a.Status,
               IpAddress = a.IpAddress,
               Browser = a.Browser,
               OperatingSystem = a.OperatingSystem,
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

               var clock = System.Diagnostics.Stopwatch.StartNew();
               var connected = await _context.Database.CanConnectAsync();
               var responseTime = clock.Elapsed.TotalMilliseconds;
               var space = (Allocated: 0m, Used: 0m);
               try
               {
                    space.Allocated = (await _context.Database.SqlQueryRaw<decimal>("SELECT CAST(SUM(size) * 8.0 / 1024 AS decimal(18,2)) AS Value FROM sys.database_files").ToListAsync())[0];
                    space.Used = (await _context.Database.SqlQueryRaw<decimal>("SELECT CAST(SUM(FILEPROPERTY(name, 'SpaceUsed')) * 8.0 / 1024 AS decimal(18,2)) AS Value FROM sys.database_files").ToListAsync())[0];
               }
               catch { /* certains hébergeurs refusent ces vues */ }

               string databaseSize = space.Allocated > 0 ? $"{space.Allocated:0.#} MB" : "N/A";
               int activeConnections = 0;
               try
               {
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
               if (!connected || diskUsage > 90 || memoryUsage > 90) status = "critical";
               else if (diskUsage > 75 || memoryUsage > 75) status = "warning";

               return new SystemHealthResponseDto
               {
                    Status = status,
                    DiskUsage = Math.Round(diskUsage, 1),
                    MemoryUsage = Math.Round(memoryUsage, 1),
                    DatabaseSize = databaseSize,
                    LastBackup = lastBackup?.ToString("O") ?? "Aucune",
                    ActiveConnections = activeConnections,
                    Connected = connected,
                    HttpStatus = connected ? 200 : 503,
                    ResponseTimeMs = Math.Round(responseTime, 1),
                    UptimeHours = Math.Round((DateTime.Now - System.Diagnostics.Process.GetCurrentProcess().StartTime).TotalHours, 1),
                    AllocatedSpaceMb = (double)space.Allocated,
                    UsedSpaceMb = (double)space.Used,
                    SpaceUsage = space.Allocated > 0 ? Math.Round((double)(100 * space.Used / space.Allocated), 1) : 0,
               };
          }
     }
}
