using SecurHR.Services.Implementations;
using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.AdminOnly)]
     [Route("api/admin/system-settings")]
     public class SystemSettingsController : BaseApiController
     {
          private readonly ISystemSettingsService _service;

          public SystemSettingsController(ISystemSettingsService service)
          {
               _service = service;
          }

          private string CurrentUser => User.Identity?.Name ?? "system";
          private string ClientIp => HttpContext.Connection.RemoteIpAddress?.ToString() ?? "";

          // ---------- Configuration ----------

          [HttpGet("config")]
          public async Task<IActionResult> GetConfig()
          {
               var result = await _service.GetConfigAsync();
               return ApiResponse(result);
          }

          [HttpPut("config")]
          public async Task<IActionResult> UpdateConfig([FromBody] UpdateSystemConfigDto dto)
          {
               try
               {
                    var result = await _service.UpdateConfigAsync(dto, CurrentUser);
                    return ApiResponse(result, "Configuration mise à jour avec succès");
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ---------- Clés API ----------

          [HttpGet("api-keys")]
          public async Task<IActionResult> GetApiKeys()
          {
               var result = await _service.GetApiKeysAsync();
               return ApiResponse(result);
          }

          [HttpPost("api-keys")]
          public async Task<IActionResult> CreateApiKey([FromBody] CreateApiKeyDto dto)
          {
               try
               {
                    var result = await _service.CreateApiKeyAsync(dto, CurrentUser);
                    return ApiCreated(result, "Clé API créée avec succès");
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("api-keys/{id}")]
          public async Task<IActionResult> UpdateApiKey(int id, [FromBody] UpdateApiKeyDto dto)
          {
               try
               {
                    var result = await _service.UpdateApiKeyAsync(id, dto);
                    return ApiResponse(result, "Clé API mise à jour avec succès");
               }
               catch (System.Collections.Generic.KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("api-keys/{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> RevokeApiKey(int id)
          {
               var result = await _service.RevokeApiKeyAsync(id, CurrentUser);
               if (!result)
                    return ApiNotFound("Clé API non trouvée");
               return ApiNoContent("Clé API révoquée avec succès");
          }

          // ---------- Sauvegardes ----------

          [HttpGet("backups")]
          public async Task<IActionResult> GetBackups()
          {
               var result = await _service.GetBackupsAsync();
               return ApiResponse(result);
          }

          [HttpPost("backups")]
          public async Task<IActionResult> CreateBackup([FromBody] CreateBackupDto dto)
          {
               try
               {
                    var result = await _service.CreateBackupAsync(dto, CurrentUser);
                    return ApiCreated(result, "Sauvegarde créée avec succès");
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("backups/{id}/restore")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> RestoreBackup(int id)
          {
               try
               {
                    var result = await _service.RestoreBackupAsync(id, CurrentUser);
                    if (!result)
                         return ApiNotFound("Sauvegarde non trouvée ou incomplète");
                    return ApiResponse<object>(null, "Base de données restaurée avec succès");
               }
               catch (Exception ex)
               {
                    return ApiBadRequest($"Échec de la restauration : {ex.Message}");
               }
          }

          /// <summary>Restaure un fichier téléchargé auparavant depuis l'application.</summary>
          [HttpPost("backups/restore-file")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          [RequestSizeLimit(100 * 1024 * 1024)]
          public Task<IActionResult> RestoreFile(IFormFile file) => Attempt(async () =>
          {
               if (file == null || file.Length == 0) return ApiBadRequest("Le fichier est vide");
               using var content = new MemoryStream();
               await file.CopyToAsync(content);
               await _service.RestoreFileAsync(content.ToArray(), CurrentUser);
               return ApiResponse(true, "Base de données restaurée avec succès");
          });

          // ---------- Import CSV ----------

          [HttpGet("import/targets")]
          public IActionResult GetImportTargets([FromServices] CsvImportService import) => ApiResponse(import.GetTargets());

          /// <param name="mapping">Objet JSON : champ de l'application -> titre de colonne.</param>
          [HttpPost("import/{target}")]
          [RequestSizeLimit(10 * 1024 * 1024)]
          public Task<IActionResult> Import(string target, IFormFile file, [FromForm] string mapping, [FromServices] CsvImportService import) => Attempt(async () =>
          {
               if (file == null || file.Length == 0) return ApiBadRequest("Le fichier est vide");
               Dictionary<string, string>? columns;
               try { columns = System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, string>>(mapping); }
               catch (System.Text.Json.JsonException) { columns = null; }
               if (columns == null) return ApiBadRequest("La correspondance des colonnes est invalide");

               await using var stream = file.OpenReadStream();
               var count = await import.ImportAsync(target, columns, stream);
               await _service.LogAsync("Importation", CurrentUser, $"{target} : {count} ligne(s)", "success", ClientIp, "data");
               return ApiResponse(count, $"{count} ligne(s) importée(s)");
          });

          [HttpDelete("backups/{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> DeleteBackup(int id)
          {
               var result = await _service.DeleteBackupAsync(id);
               if (!result)
                    return ApiNotFound("Sauvegarde non trouvée");
               return ApiNoContent("Sauvegarde supprimée avec succès");
          }

          // La sauvegarde contient toutes les branches : seul le super_admin la télécharge.
          [HttpGet("backups/{id}/download")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> DownloadBackup(int id)
          {
               try
               {
                    var (content, fileName) = await _service.DownloadBackupAsync(id);
                    return File(content, "application/octet-stream", fileName);
               }
               catch (System.Collections.Generic.KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (System.IO.FileNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          // ---------- Journal d'audit ----------

          [HttpGet("audit-logs")]
          public async Task<IActionResult> GetAuditLogs([FromQuery] string category = "", [FromQuery] int limit = 100, [FromQuery] int offset = 0, [FromQuery] string user = "", [FromQuery(Name = "event")] string evt = "")
          {
               var result = await _service.GetAuditLogsAsync(category ?? "", limit, offset, user ?? "", evt ?? "");
               return ApiResponse(result);
          }

          [HttpGet("audit-logs/export")]
          public async Task<IActionResult> ExportAuditLogs()
          {
               var bytes = await _service.ExportAuditLogsAsync();
               return File(bytes, "text/csv", $"audit-logs-{DateTime.UtcNow:yyyyMMdd}.csv");
          }

          // ---------- Maintenance ----------

          [HttpGet("maintenance/tasks")]
          public async Task<IActionResult> GetMaintenanceTasks()
          {
               var result = await _service.GetMaintenanceTasksAsync();
               return ApiResponse(result);
          }

          [HttpPost("maintenance/schedule")]
          public async Task<IActionResult> ScheduleMaintenance([FromBody] ScheduleMaintenanceDto dto)
          {
               var result = await _service.ScheduleMaintenanceAsync(dto);
               return ApiCreated(result, "Tâche de maintenance planifiée avec succès");
          }

          [HttpPost("maintenance/tasks/{id}/run")]
          public async Task<IActionResult> RunMaintenanceTask(int id)
          {
               try
               {
                    var result = await _service.RunMaintenanceTaskAsync(id);
                    return ApiResponse(result, "Tâche de maintenance exécutée");
               }
               catch (System.Collections.Generic.KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("maintenance/tasks/{id}")]
          public async Task<IActionResult> GetMaintenanceTaskStatus(int id)
          {
               try
               {
                    var result = await _service.GetMaintenanceTaskStatusAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Collections.Generic.KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          // ---------- Santé système ----------

          [HttpGet("health")]
          public async Task<IActionResult> GetSystemHealth()
          {
               var result = await _service.GetSystemHealthAsync();
               return ApiResponse(result);
          }
     }
}
