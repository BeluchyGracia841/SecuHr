using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service d'administration système (Paramètres Système) : configuration,
     /// clés API, sauvegardes/restaurations SQL Server, journal d'audit,
     /// tâches de maintenance et santé du serveur.
     /// </summary>
     public interface ISystemSettingsService
     {
          // Configuration
          Task<SystemConfigResponseDto> GetConfigAsync();
          Task<SystemConfigResponseDto> UpdateConfigAsync(UpdateSystemConfigDto dto, string performedBy);

          // Clés API
          Task<List<ApiKeyResponseDto>> GetApiKeysAsync();
          Task<ApiKeyResponseDto> CreateApiKeyAsync(CreateApiKeyDto dto, string performedBy);
          Task<ApiKeyResponseDto> UpdateApiKeyAsync(int id, UpdateApiKeyDto dto);
          Task<bool> RevokeApiKeyAsync(int id, string performedBy);

          // Sauvegardes
          Task<List<BackupRecordResponseDto>> GetBackupsAsync();
          Task<BackupRecordResponseDto> CreateBackupAsync(CreateBackupDto dto, string performedBy);
          Task<bool> RestoreBackupAsync(int id, string performedBy);
          Task RestoreFileAsync(byte[] file, string performedBy);
          Task<bool> DeleteBackupAsync(int id);
          Task<(byte[] Content, string FileName)> DownloadBackupAsync(int id);

          // Journal d'audit
          Task<List<AuditLogResponseDto>> GetAuditLogsAsync(string category, int limit, int offset, string user = "", string evt = "");
          Task<byte[]> ExportAuditLogsAsync();
          Task LogAsync(string action, string performedBy, string details, string status, string ipAddress, string category);

          // Maintenance
          Task<List<MaintenanceTaskResponseDto>> GetMaintenanceTasksAsync();
          Task<MaintenanceTaskResponseDto> ScheduleMaintenanceAsync(ScheduleMaintenanceDto dto);
          Task<MaintenanceTaskResponseDto> RunMaintenanceTaskAsync(int id);
          Task<MaintenanceTaskResponseDto> GetMaintenanceTaskStatusAsync(int id);

          // Santé système
          Task<SystemHealthResponseDto> GetSystemHealthAsync();
     }
}
