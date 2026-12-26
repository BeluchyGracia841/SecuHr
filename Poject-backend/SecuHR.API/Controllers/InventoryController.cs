using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using System;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.InventoryRead)]
     public class InventoryController : BaseApiController
     {
          private readonly IInventoryService _inventoryService;
          private readonly IWeaponService _weaponService;
          private readonly IMunitionService _munitionService;
          private readonly IEquipmentService _equipmentService;
          private readonly IVehicleService _vehicleService;
          private readonly IMaterialService _materialService;
          private readonly IStockEntryService _stockEntryService;
          private readonly IStockOutService _stockOutService;
          private readonly IStockReportService _stockReportService;

          public InventoryController(
              IInventoryService inventoryService,
              IWeaponService weaponService,
              IMunitionService munitionService,
              IEquipmentService equipmentService,
              IVehicleService vehicleService,
              IMaterialService materialService,
              IStockEntryService stockEntryService,
              IStockOutService stockOutService,
              IStockReportService stockReportService)
          {
               _inventoryService = inventoryService;
               _weaponService = weaponService;
               _munitionService = munitionService;
               _equipmentService = equipmentService;
               _vehicleService = vehicleService;
               _materialService = materialService;
               _stockEntryService = stockEntryService;
               _stockOutService = stockOutService;
               _stockReportService = stockReportService;
          }

          // ============================================
          // WEAPONS
          // ============================================
          [HttpGet("weapons")]
          public async Task<IActionResult> GetWeapons([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _weaponService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("weapons/{serie}")]
          public async Task<IActionResult> GetWeaponBySerie(string serie)
          {
               try
               {
                    var result = await _weaponService.GetWeaponBySerieAsync(serie);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("weapons/status/{status}")]
          public async Task<IActionResult> GetWeaponsByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _weaponService.GetWeaponsByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("weapons/type/{type}")]
          public async Task<IActionResult> GetWeaponsByType(string type, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _weaponService.GetWeaponsByTypeAsync(type, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("weapons")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> CreateWeapon([FromBody] CreateWeaponDto createDto)
          {
               try
               {
                    var result = await _weaponService.CreateAsync(createDto);
                    return ApiCreated(result, "Arme créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("weapons/{serie}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> UpdateWeapon(string serie, [FromBody] UpdateWeaponDto updateDto)
          {
               try
               {
                    var result = await _weaponService.UpdateAsync(serie, updateDto);
                    return ApiResponse(result, "Arme mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("weapons/{serie}/assign/{empCode}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> AssignWeapon(string serie, string empCode)
          {
               try
               {
                    var result = await _weaponService.AssignWeaponToEmployeeAsync(serie, empCode);
                    return ApiResponse(result, "Arme assignée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("weapons/{serie}/return")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ReturnWeapon(string serie)
          {
               try
               {
                    var result = await _weaponService.ReturnWeaponToStockAsync(serie);
                    return ApiResponse(result, "Arme retournée au stock avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("weapons/{serie}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> DeleteWeapon(string serie)
          {
               try
               {
                    var result = await _weaponService.DeleteAsync(serie);
                    if (result)
                         return ApiNoContent("Arme supprimée avec succès");
                    return ApiNotFound("Arme non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // MUNITIONS
          // ============================================
          [HttpGet("munitions")]
          public async Task<IActionResult> GetMunitions([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _munitionService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("munitions/caliber/{caliber}")]
          public async Task<IActionResult> GetMunitionsByCaliber(string caliber, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _munitionService.GetMunitionsByCaliberAsync(caliber, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("munitions")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> CreateMunition([FromBody] CreateMunitionDto createDto)
          {
               try
               {
                    var result = await _munitionService.CreateAsync(createDto);
                    return ApiCreated(result, "Munition créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("munitions/{id}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> UpdateMunition(int id, [FromBody] UpdateMunitionDto updateDto)
          {
               try
               {
                    var result = await _munitionService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Munition mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("munitions/{id}/add-stock")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> AddMunitionStock(int id, [FromBody] AddStockQuantityDto quantityDto)
          {
               try
               {
                    var result = await _munitionService.AddMunitionStockAsync(id, quantityDto.Quantity);
                    return ApiResponse(result, "Stock de munitions ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("munitions/{id}/consume")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ConsumeMunition(int id, [FromBody] AddStockQuantityDto quantityDto)
          {
               try
               {
                    var result = await _munitionService.ConsumeMunitionAsync(id, quantityDto.Quantity);
                    return ApiResponse(result, "Munitions consommées avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // EQUIPMENT
          // ============================================
          [HttpGet("equipments")]
          public async Task<IActionResult> GetEquipments([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _equipmentService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("equipments/{serie}")]
          public async Task<IActionResult> GetEquipmentBySerie(string serie)
          {
               try
               {
                    var result = await _equipmentService.GetEquipmentBySerieAsync(serie);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost("equipments")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> CreateEquipment([FromBody] CreateEquipmentDto createDto)
          {
               try
               {
                    var result = await _equipmentService.CreateAsync(createDto);
                    return ApiCreated(result, "Équipement créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("equipments/{serie}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> UpdateEquipment(string serie, [FromBody] UpdateEquipmentDto updateDto)
          {
               try
               {
                    var result = await _equipmentService.UpdateAsync(serie, updateDto);
                    return ApiResponse(result, "Équipement mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("equipments/{serie}/assign/{empCode}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> AssignEquipment(string serie, string empCode)
          {
               try
               {
                    var result = await _equipmentService.AssignEquipmentToEmployeeAsync(serie, empCode);
                    return ApiResponse(result, "Équipement assigné avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("equipments/{serie}/return")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ReturnEquipment(string serie)
          {
               try
               {
                    var result = await _equipmentService.ReturnEquipmentToStockAsync(serie);
                    return ApiResponse(result, "Équipement retourné au stock avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // VEHICLES
          // ============================================
          [HttpGet("vehicles")]
          public async Task<IActionResult> GetVehicles([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _vehicleService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("vehicles/{vin}")]
          public async Task<IActionResult> GetVehicleByVin(string vin)
          {
               try
               {
                    var result = await _vehicleService.GetVehicleByVinAsync(vin);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost("vehicles")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> CreateVehicle([FromBody] CreateVehicleDto createDto)
          {
               try
               {
                    var result = await _vehicleService.CreateAsync(createDto);
                    return ApiCreated(result, "Véhicule créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("vehicles/{vin}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> UpdateVehicle(string vin, [FromBody] UpdateVehicleDto updateDto)
          {
               try
               {
                    var result = await _vehicleService.UpdateAsync(vin, updateDto);
                    return ApiResponse(result, "Véhicule mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("vehicles/{vin}/assign/{stationCode}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> AssignVehicle(string vin, string stationCode)
          {
               try
               {
                    var result = await _vehicleService.AssignVehicleToStationAsync(vin, stationCode);
                    return ApiResponse(result, "Véhicule assigné avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("vehicles/{vin}/return")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ReturnVehicle(string vin)
          {
               try
               {
                    var result = await _vehicleService.ReturnVehicleToStockAsync(vin);
                    return ApiResponse(result, "Véhicule retourné au stock avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // MATERIALS
          // ============================================
          [HttpGet("materials")]
          public async Task<IActionResult> GetMaterials([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _materialService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpPost("materials")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> CreateMaterial([FromBody] CreateMaterialDto createDto)
          {
               try
               {
                    var result = await _materialService.CreateAsync(createDto);
                    return ApiCreated(result, "Matériel créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpGet("materials/{id}")]
          public async Task<IActionResult> GetMaterialById(int id)
          {
               try
               {
                    var result = await _materialService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPut("materials/{id}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> UpdateMaterial(int id, [FromBody] UpdateMaterialDto updateDto)
          {
               try
               {
                    var result = await _materialService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Matériel mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("materials/{id}/add-stock")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> AddMaterialStock(int id, [FromBody] AddStockQuantityDto quantityDto)
          {
               try
               {
                    var result = await _materialService.AddMaterialStockAsync(id, quantityDto.Quantity);
                    return ApiResponse(result, "Stock de matériel ajouté avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("materials/{id}/consume")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ConsumeMaterial(int id, [FromBody] AddStockQuantityDto quantityDto)
          {
               try
               {
                    var result = await _materialService.ConsumeMaterialAsync(id, quantityDto.Quantity);
                    return ApiResponse(result, "Matériel consommé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // STOCK ENTRIES
          // ============================================
          [HttpGet("stock-entries")]
          public async Task<IActionResult> GetStockEntries([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _stockEntryService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("stock-entries/category/{category}")]
          public async Task<IActionResult> GetStockEntriesByCategory(string category, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _stockEntryService.GetStockEntriesByCategoryAsync(category, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("stock-entries/receive")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ReceiveStock([FromBody] CreateStockEntryDto createDto)
          {
               try
               {
                    var result = await _inventoryService.ReceiveStockAsync(createDto);
                    return ApiCreated(result, "Stock reçu avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // STOCK OUTS
          // ============================================
          [HttpGet("stock-outs")]
          public async Task<IActionResult> GetStockOuts([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _stockOutService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("stock-outs/category/{category}")]
          public async Task<IActionResult> GetStockOutsByCategory(string category, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _stockOutService.GetStockOutsByCategoryAsync(category, page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost("stock-outs/issue")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> IssueStock([FromBody] CreateStockOutDto createDto)
          {
               try
               {
                    var result = await _inventoryService.IssueStockAsync(createDto);
                    return ApiCreated(result, "Stock sorti avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("stock-outs/{id}/return")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public async Task<IActionResult> ReturnStockItem(int id)
          {
               try
               {
                    var result = await _stockOutService.ReturnStockItemAsync(id);
                    return ApiResponse(result, "Article retourné au stock avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // REPORTS
          // ============================================
          [HttpGet("reports/balance")]
          public async Task<IActionResult> GetBalanceReport([FromQuery] DateTime? asOfDate = null)
          {
               var result = await _stockReportService.GenerateBalanceReportAsync(asOfDate);
               return ApiResponse(result);
          }

          [HttpGet("reports/movement")]
          public async Task<IActionResult> GetMovementReport([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
          {
               var result = await _stockReportService.GenerateMovementReportAsync(startDate, endDate);
               return ApiResponse(result);
          }

          [HttpGet("reports/category/{category}")]
          public async Task<IActionResult> GetCategoryReport(string category, [FromQuery] DateTime? asOfDate = null)
          {
               var result = await _stockReportService.GenerateCategoryReportAsync(category, asOfDate);
               return ApiResponse(result);
          }

          [HttpGet("reports/summary")]
          public async Task<IActionResult> GetSummary([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
          {
               var result = await _stockReportService.GetStockMovementSummaryAsync(startDate, endDate);
               return ApiResponse(result);
          }

          [HttpGet("reports/value")]
          public async Task<IActionResult> GetValueSummary([FromQuery] DateTime? asOfDate = null)
          {
               var result = await _stockReportService.GetStockValueSummaryAsync(asOfDate);
               return ApiResponse(result);
          }

          [HttpGet("reports/status-summary")]
          public async Task<IActionResult> GetStatusSummary()
          {
               var result = await _inventoryService.GetStockStatusSummaryAsync();
               return ApiResponse(result);
          }

          [HttpGet("reports/balance/export")]
          public async Task<IActionResult> ExportBalanceReport([FromQuery] DateTime? asOfDate = null)
          {
               var report = await _stockReportService.GenerateBalanceReportAsync(asOfDate);
               var csv = await _stockReportService.ExportReportToExcelAsync(report);
               return File(csv, "text/csv", $"balance_report_{DateTime.Now:yyyyMMdd}.csv");
          }

          [HttpGet("reports/movement/export")]
          public async Task<IActionResult> ExportMovementReport([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
          {
               var report = await _stockReportService.GenerateMovementReportAsync(startDate, endDate);
               var csv = await _stockReportService.ExportReportToExcelAsync(report);
               return File(csv, "text/csv", $"movement_report_{DateTime.Now:yyyyMMdd}.csv");
          }

          // ============================================
          // JOURNAUX, CONSULTATION ET MODIFICATION
          // ============================================
          [HttpGet("status-logs")]
          public async Task<IActionResult> GetStatusLogs([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string category = "") =>
               ApiResponse(await _inventoryService.GetStatusLogsAsync(page, pageSize, search ?? "", category ?? ""));

          [HttpGet("assignment-logs")]
          public async Task<IActionResult> GetAssignmentLogs([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string search = "", [FromQuery] string category = "") =>
               ApiResponse(await _inventoryService.GetAssignmentLogsAsync(page, pageSize, search ?? "", category ?? ""));

          [HttpPost("condition")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public Task<IActionResult> ChangeCondition([FromBody] ChangeConditionDto dto) => Attempt(async () =>
               await _inventoryService.UpdateStockStatusAsync(dto.Category, dto.Serie, dto.Condition, dto.Quantity)
                    ? ApiResponse(true, "État modifié avec succès")
                    : ApiNotFound("Article non trouvé"));

          [HttpGet("stock-entries/{id:int}")]
          public Task<IActionResult> GetStockEntry(int id) => Attempt(async () => ApiResponse(await _stockEntryService.GetByIdAsync(id)));

          [HttpPut("stock-entries/{id:int}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public Task<IActionResult> UpdateStockEntry(int id, [FromBody] UpdateStockEntryDto dto) =>
               Attempt(async () => ApiResponse(await _stockEntryService.UpdateAsync(id, dto), "Entrée modifiée avec succès"));

          [HttpGet("stock-outs/{id:int}")]
          public Task<IActionResult> GetStockOut(int id) => Attempt(async () => ApiResponse(await _stockOutService.GetByIdAsync(id)));

          [HttpPut("stock-outs/{id:int}")]
          [Authorize(Roles = AccessRoles.InventoryWrite)]
          public Task<IActionResult> UpdateStockOut(int id, [FromBody] UpdateStockOutDto dto) =>
               Attempt(async () => ApiResponse(await _stockOutService.UpdateAsync(id, dto), "Sortie modifiée avec succès"));

          // ============================================
          // UTILITY - Reassign
          // ============================================
          [HttpPost("reassign")]
          [Authorize(Roles = AccessRoles.InventoryReassign)]
          public async Task<IActionResult> ReassignStock([FromBody] ReassignStockDto reassignDto)
          {
               try
               {
                    var result = await _inventoryService.ReassignStockAsync(
                        reassignDto.StockOutCode,
                        reassignDto.NewConsigneeType,
                        reassignDto.NewConsigneeName);
                    return result ? ApiResponse(result, "Réassignation effectuée avec succès") : ApiNotFound("Sortie non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          // ============================================
          // UTILITY - Available Stock
          // ============================================
          [HttpGet("available/{category}")]
          // description is optional: left out, it sums the whole category, since
          // Contains("") matches every item name.
          public async Task<IActionResult> GetAvailableStock(string category, [FromQuery] string? description)
          {
               description ??= string.Empty;
               var quantity = await _inventoryService.GetAvailableStockQuantityAsync(category, description);
               return ApiResponse(new { Quantity = quantity });
          }

          [HttpGet("available-check")]
          public async Task<IActionResult> CheckStockAvailability([FromQuery] string category, [FromQuery] string serie)
          {
               var isAvailable = await _inventoryService.IsStockAvailableAsync(category, serie);
               return ApiResponse(new { IsAvailable = isAvailable });
          }
     }

     public class ChangeConditionDto
     {
          public string Category { get; set; } = "";
          /// <summary>Numéro de série ou VIN ; code de l'article pour munitions et matériels.</summary>
          public string Serie { get; set; } = "";
          public string Condition { get; set; } = "";
          public int Quantity { get; set; } = 1;
     }

     public class AddStockQuantityDto
     {
          public int Quantity { get; set; }
     }

     public class ReassignStockDto
     {
          public int StockOutCode { get; set; }
          public string NewConsigneeType { get; set; }
          public string NewConsigneeName { get; set; }
     }
}