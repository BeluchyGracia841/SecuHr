using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class InventoryService : IInventoryService
     {
          private readonly SecurHRDbContext _context;
          private readonly IMapper _mapper;
          private readonly IStockEntryService _stockEntryService;
          private readonly IStockOutService _stockOutService;

          public InventoryService(
              SecurHRDbContext context,
              IMapper mapper,
              IStockEntryService stockEntryService,
              IStockOutService stockOutService)
          {
               _context = context;
               _mapper = mapper;
               _stockEntryService = stockEntryService;
               _stockOutService = stockOutService;
          }

          public async Task<StockEntryResponseDto> ReceiveStockAsync(CreateStockEntryDto stockEntryDto)
          {
               // Vérifier si l'article existe déjà en stock
               if (!string.IsNullOrEmpty(stockEntryDto.SteSerie))
               {
                    var existing = await _context.StockEntries
                        .FirstOrDefaultAsync(s => s.SteSerie == stockEntryDto.SteSerie &&
                                                 s.SteCategory == stockEntryDto.SteCategory);

                    if (existing != null)
                         throw new InvalidOperationException("Cet article existe déjà en stock.");
               }

               var result = await _stockEntryService.CreateAsync(stockEntryDto);

               // Mettre à jour le status_sum
               await UpdateStatusSumAsync(result);

               return result;
          }

          public async Task<StockOutResponseDto> IssueStockAsync(CreateStockOutDto stockOutDto)
          {
               // Vérifier la disponibilité
               var available = await GetAvailableStockQuantityAsync(
                   stockOutDto.StoCategory,
                   stockOutDto.StoDescription);

               if (stockOutDto.StoQty > available)
                    throw new InvalidOperationException("Stock insuffisant.");

               var result = await _stockOutService.CreateAsync(stockOutDto);

               // Mettre à jour le status_sum
               await UpdateStatusSumAsync(result);

               return result;
          }

          public async Task<bool> UpdateStockStatusAsync(string category, string serie, string condition, int quantity)
          {
               // Trouver l'article en stock
               var stockEntry = await _context.StockEntries
                   .FirstOrDefaultAsync(s => s.SteCategory == category &&
                                            s.SteSerie == serie &&
                                            s.SteStatus == "En stock");

               if (stockEntry == null)
                    return false;

               // Créer un status_log
               var statusLog = new StatusLog
               {
                    SlDate = DateTime.UtcNow,
                    SlCategory = category,
                    SlDescription = stockEntry.SteName,
                    SlSerie = serie,
                    StlQty = quantity,
                    SlStatus = "En stock",
                    SlCondition = condition,
                    BranchId = stockEntry.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);

               // Mettre à jour la condition de l'article
               switch (category)
               {
                    case "Arme à feu":
                         var weapon = await _context.Weapons
                             .FirstOrDefaultAsync(w => w.WpSerie == serie);
                         if (weapon != null)
                         {
                              weapon.WpCondition = condition;
                              weapon.UpdatedAt = DateTime.UtcNow;
                         }
                         break;
                    case "Équipement":
                         var equipment = await _context.Equipments
                             .FirstOrDefaultAsync(e => e.EqSerie == serie);
                         if (equipment != null)
                         {
                              equipment.EqCondition = condition;
                              equipment.UpdatedAt = DateTime.UtcNow;
                         }
                         break;
                    case "Véhicule":
                         var vehicle = await _context.Vehicles
                             .FirstOrDefaultAsync(v => v.VhVin == serie);
                         if (vehicle != null)
                         {
                              vehicle.VhCondition = condition;
                              vehicle.UpdatedAt = DateTime.UtcNow;
                         }
                         break;
               }

               await _context.SaveChangesAsync();

               // Mettre à jour le status_sum
               await UpdateStatusSumAsync(category, serie, condition, quantity);

               return true;
          }

          public async Task<StockReportResponseDto> GetStockBalanceReportAsync(DateTime? asOfDate = null)
          {
               var date = asOfDate ?? DateTime.UtcNow;

               var report = new StockReportResponseDto
               {
                    ReportType = "Balance",
                    StartDate = date,
                    EndDate = date,
                    Categories = new List<StockCategoryReportDto>()
               };

               var categories = new[] { "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels" };

               foreach (var category in categories)
               {
                    var categoryReport = new StockCategoryReportDto
                    {
                         Category = category,
                         Items = new List<StockItemReportDto>()
                    };

                    // Récupérer les articles par catégorie
                    var items = await _context.StatusSums
                        .Where(s => s.SmCategory == category && s.SmDate <= date)
                        .GroupBy(s => s.SmDescription)
                        .Select(g => new
                        {
                             Description = g.Key,
                             TotalStock = g.Sum(x => x.SmBalance),
                             Acceptable = g.Where(x => x.SmCondition == "Acceptable").Sum(x => x.SmBalance),
                             Bon = g.Where(x => x.SmCondition == "Bon").Sum(x => x.SmBalance),
                             Excellent = g.Where(x => x.SmCondition == "Excellent").Sum(x => x.SmBalance),
                             Endommage = g.Where(x => x.SmCondition == "Endommagé").Sum(x => x.SmBalance)
                        })
                        .ToListAsync();

                    foreach (var item in items)
                    {
                         categoryReport.Items.Add(new StockItemReportDto
                         {
                              Description = item.Description,
                              TotalStock = item.TotalStock,
                              Acceptable = item.Acceptable,
                              Bon = item.Bon,
                              Excellent = item.Excellent,
                              Endommage = item.Endommage
                         });
                    }

                    report.Categories.Add(categoryReport);
               }

               return report;
          }

          public async Task<StockReportResponseDto> GetStockMovementReportAsync(DateTime startDate, DateTime endDate)
          {
               var report = new StockReportResponseDto
               {
                    ReportType = "Mouvement",
                    StartDate = startDate,
                    EndDate = endDate,
                    Categories = new List<StockCategoryReportDto>()
               };

               var categories = new[] { "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels" };

               foreach (var category in categories)
               {
                    var categoryReport = new StockCategoryReportDto
                    {
                         Category = category,
                         Items = new List<StockItemReportDto>()
                    };

                    // Récupérer les mouvements par catégorie
                    var movements = await _context.StockLogs
                        .Where(s => s.StkCategory == category &&
                                   s.StkDate >= startDate &&
                                   s.StkDate <= endDate)
                        .GroupBy(s => s.StkDescription)
                        .Select(g => new
                        {
                             Description = g.Key,
                             StockDebut = g.Min(x => x.StkInit),
                             Entrees = g.Sum(x => x.StkIn),
                             Sorties = g.Sum(x => x.StkOut),
                             Balance = g.OrderByDescending(x => x.StkDate).FirstOrDefault().StkBal
                        })
                        .ToListAsync();

                    foreach (var movement in movements)
                    {
                         categoryReport.Items.Add(new StockItemReportDto
                         {
                              Description = movement.Description,
                              StockDebut = movement.StockDebut,
                              Entrees = movement.Entrees,
                              Sorties = movement.Sorties,
                              Balance = movement.Balance
                         });
                    }

                    report.Categories.Add(categoryReport);
               }

               return report;
          }

          public async Task<bool> ReassignStockAsync(int stockOutCode, string newConsigneeType, string newConsigneeName)
          {
               var stockOut = await _context.StockOuts
                   .FirstOrDefaultAsync(s => s.StoCode == stockOutCode);

               if (stockOut == null)
                    return false;

               if (stockOut.StoStatus != "Assignation")
                    throw new InvalidOperationException("Seul un article assigné peut être réassigné.");

               // Créer une nouvelle sortie pour le nouveau consignataire
               var newStockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = stockOut.StoCategory,
                    StoDescription = stockOut.StoDescription,
                    StoReason = "Assignation",
                    StoSerie = stockOut.StoSerie,
                    WpSerie = stockOut.WpSerie,
                    EqSerie = stockOut.EqSerie,
                    VhVin = stockOut.VhVin,
                    MntCode = stockOut.MntCode,
                    MatCode = stockOut.MatCode,
                    StoQty = stockOut.StoQty,
                    ConsType = newConsigneeType,
                    ConsName = newConsigneeName,
                    StoCondition = stockOut.StoCondition,
                    StoStatus = "Assignation",
                    BranchId = stockOut.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               // Gérer le consignataire selon le type
               if (newConsigneeType == "Employé")
               {
                    var employee = await _context.EmployeePis
                        .FirstOrDefaultAsync(e => $"{e.EmpLastname}, {e.EmpFirstname}" == newConsigneeName);
                    if (employee != null)
                         newStockOut.EmpCode = employee.EmpCode;
               }
               else if (newConsigneeType == "Poste d'affectation")
               {
                    var station = await _context.Stations
                        .FirstOrDefaultAsync(s => s.Sname == newConsigneeName);
                    if (station != null)
                         newStockOut.Scode = station.Scode;
               }

               await _context.StockOuts.AddAsync(newStockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour l'ancien stock_out
               stockOut.StoStatus = "Remise";
               stockOut.StoReason = "Remise";
               stockOut.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetAvailableStockQuantityAsync(string category, string description)
          {
               var available = await _context.StockEntries
                   .Where(s => s.SteCategory == category &&
                              s.SteName.Contains(description) &&
                              s.SteStatus == "En stock")
                   .SumAsync(s => s.SteQty);

               return available;
          }

          public async Task<bool> IsStockAvailableAsync(string category, string serie)
          {
               var available = await _context.StockEntries
                   .AnyAsync(s => s.SteCategory == category &&
                                 s.SteSerie == serie &&
                                 s.SteStatus == "En stock");

               return available;
          }

          public async Task<StockStatusSummaryDto> GetStockStatusSummaryAsync()
          {
               var summary = new StockStatusSummaryDto();

               // Armes
               summary.TotalWeapons = await _context.Weapons.CountAsync();
               summary.WeaponsInStock = await _context.Weapons
                   .CountAsync(w => w.WpStatus == "En stock");
               summary.WeaponsAssigned = await _context.Weapons
                   .CountAsync(w => w.WpStatus == "Assignation");

               // Munitions
               summary.TotalMunitions = await _context.Munitions.CountAsync();
               summary.MunitionsInStock = await _context.Munitions
                   .CountAsync(m => m.MntStatus == "En stock");
               summary.MunitionsAssigned = await _context.Munitions
                   .CountAsync(m => m.MntStatus == "Assignation");

               // Équipements
               summary.TotalEquipment = await _context.Equipments.CountAsync();
               summary.EquipmentInStock = await _context.Equipments
                   .CountAsync(e => e.EqStatus == "En stock");
               summary.EquipmentAssigned = await _context.Equipments
                   .CountAsync(e => e.EqStatus == "Assignation");

               // Véhicules
               summary.TotalVehicles = await _context.Vehicles.CountAsync();
               summary.VehiclesInStock = await _context.Vehicles
                   .CountAsync(v => v.VhStatus == "En stock");
               summary.VehiclesAssigned = await _context.Vehicles
                   .CountAsync(v => v.VhStatus == "Assignation");

               // Matériels
               summary.TotalMaterials = await _context.Materials.CountAsync();
               summary.MaterialsInStock = await _context.Materials
                   .CountAsync(m => m.MatStatus == "En stock");
               summary.MaterialsAssigned = await _context.Materials
                   .CountAsync(m => m.MatStatus == "Assignation");

               return summary;
          }

          // Méthodes privées pour la mise à jour des statuts
          private async Task UpdateStatusSumAsync(StockEntryResponseDto entry)
          {
               await RecordStockMovementAsync(
                   category: entry.SteCategory,
                   description: entry.SteName,
                   serie: entry.SteSerie,
                   condition: entry.SteCondition,
                   date: entry.SteDate,
                   status: entry.SteStatus,
                   quantityIn: entry.SteQty,
                   quantityOut: 0,
                   branchId: entry.BranchId);
          }

          private async Task UpdateStatusSumAsync(StockOutResponseDto result)
          {
               await RecordStockMovementAsync(
                   category: result.StoCategory,
                   description: result.StoDescription,
                   serie: result.StoSerie,
                   condition: result.StoCondition,
                   date: result.StoDate,
                   status: result.StoStatus,
                   quantityIn: 0,
                   quantityOut: result.StoQty,
                   branchId: result.BranchId);
          }

          private async Task UpdateStatusSumAsync(string category, string serie, string condition, int quantity)
          {
               var entry = await _context.StockEntries
                   .Where(s => s.SteCategory == category && s.SteSerie == serie)
                   .Select(s => new { s.SteName, s.BranchId })
                   .FirstOrDefaultAsync();

               await RecordStockMovementAsync(
                   category: category,
                   description: entry?.SteName ?? $"{category} - {serie}",
                   serie: serie,
                   condition: condition,
                   date: DateTime.UtcNow,
                   status: "En stock",
                   quantityIn: quantity,
                   quantityOut: 0,
                   branchId: entry?.BranchId);
          }

          /// <summary>
          /// Writes one stock movement: the status_log line that records it, then the
          /// status_sum line that carries the running balance. status_sum.SlCode is a
          /// foreign key to status_log, so the log has to be saved first to get its
          /// generated code. The balance continues from the last movement of the same
          /// item and condition, which is the grouping the stock reports read.
          /// </summary>
          private async Task RecordStockMovementAsync(
              string category,
              string description,
              string? serie,
              string condition,
              DateTime date,
              string? status,
              int quantityIn,
              int quantityOut,
              int? branchId)
          {
               var statusLog = new StatusLog
               {
                    SlDate = date,
                    SlCategory = category,
                    SlDescription = description,
                    SlSerie = serie,
                    StlQty = quantityIn > 0 ? quantityIn : quantityOut,
                    SlStatus = string.IsNullOrWhiteSpace(status) ? "En stock" : status,
                    SlCondition = condition,
                    BranchId = branchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);
               await _context.SaveChangesAsync();

               var previousBalance = await _context.StatusSums
                   .Where(s => s.SmCategory == category &&
                               s.SmDescription == description &&
                               s.SmCondition == condition)
                   .OrderByDescending(s => s.SmDate)
                   .ThenByDescending(s => s.SmCode)
                   .Select(s => (int?)s.SmBalance)
                   .FirstOrDefaultAsync() ?? 0;

               var statusSum = new StatusSum
               {
                    SlCode = statusLog.SlCode,
                    SmDescription = description,
                    SmCategory = category,
                    SmCondition = condition,
                    SmDate = date,
                    SmInitial = previousBalance,
                    SmIn = quantityIn,
                    SmOut = quantityOut,
                    SmBalance = previousBalance + quantityIn - quantityOut,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusSums.AddAsync(statusSum);
               await _context.SaveChangesAsync();
          }
     }
}