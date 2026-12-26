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
                    if (await IsStockAvailableAsync(stockEntryDto.SteCategory, stockEntryDto.SteSerie))
                         throw new InvalidOperationException("Cet article existe déjà en stock.");
               }

               var result = await _stockEntryService.CreateAsync(stockEntryDto);

               return result;
          }

          public async Task<StockOutResponseDto> IssueStockAsync(CreateStockOutDto stockOutDto)
          {
               var result = await _stockOutService.CreateAsync(stockOutDto);

               return result;
          }

          public async Task<bool> UpdateStockStatusAsync(string category, string serie, string condition, int quantity)
          {
               if (condition is not ("Acceptable" or "Bon" or "Excellent" or "Endommagé"))
                    throw new InvalidOperationException("État invalide : Acceptable, Bon, Excellent ou Endommagé.");

               string description, from, status;
               int? branch, munition = null, material = null;

               // Pour les munitions et matériels, « serie » porte le code de l'article.
               switch (category)
               {
                    case "Arme à feu" when await _context.Weapons.FindAsync(serie) is { } w:
                         (description, from, status, branch) = ($"{w.WpMark} {w.WpModel} {w.WpCaliber}", w.WpCondition, w.WpStatus, w.BranchId);
                         w.WpCondition = condition;
                         break;
                    case "Équipement" when await _context.Equipments.FindAsync(serie) is { } e:
                         (description, from, status, branch) = (await DescriptionOfAsync(l => l.EqSerie == serie), e.EqCondition, e.EqStatus, e.BranchId);
                         e.EqCondition = condition;
                         break;
                    case "Véhicule" when await _context.Vehicles.FindAsync(serie) is { } v:
                         (description, from, status, branch) = ($"{v.VhMark} {v.VhModel} {v.VhYear}", v.VhCondition, v.VhStatus, v.BranchId);
                         v.VhCondition = condition;
                         break;
                    case "Munition" when int.TryParse(serie, out var id) && await _context.Munitions.FindAsync(id) is { } m:
                         (description, from, status, branch, munition) = ($"Cartouche {m.MntCaliber}", m.MntCondition, "En stock", m.BranchId, id);
                         m.MntCondition = condition;
                         break;
                    case "Autres matériels" when int.TryParse(serie, out var id) && await _context.Materials.FindAsync(id) is { } x:
                         (description, from, status, branch, material) = (await DescriptionOfAsync(l => l.MatCode == id), x.MatCondition, "En stock", x.BranchId, id);
                         x.MatCondition = condition;
                         break;
                    default:
                         return false;
               }

               if (from == condition)
                    throw new InvalidOperationException("L'article est déjà dans cet état.");

               var bulk = munition != null || material != null;
               if (bulk)
               {
                    var available = await GetAvailableStockQuantityAsync(category, description);
                    if (quantity <= 0 || quantity > available)
                         throw new InvalidOperationException($"La quantité doit être comprise entre 1 et {available}.");
               }

               await StockLedger.ChangeConditionAsync(_context, category, description, bulk ? null : serie,
                    from, condition, bulk ? quantity : 1, branch, munition, material, status);
               await _context.SaveChangesAsync();
               return true;
          }

          private async Task<string> DescriptionOfAsync(System.Linq.Expressions.Expression<Func<StockLog, bool>> item) =>
               await _context.StockLogs.Where(item).OrderByDescending(l => l.StkCode).Select(l => l.StkDescription).FirstOrDefaultAsync()
               ?? throw new KeyNotFoundException("Cet article n'a aucun mouvement de stock.");

          public async Task<PagedResultDto<StatusLogDto>> GetStatusLogsAsync(int page, int pageSize, string search, string category)
          {
               var q = _context.StatusLogs.Where(l => (category == "" || l.SlCategory == category) &&
                    (search == "" || l.SlDescription.Contains(search) || l.SlSerie!.Contains(search)));
               var total = await q.CountAsync();
               var items = await q.OrderByDescending(l => l.SlDate).ThenByDescending(l => l.SlCode)
                    .Skip((page - 1) * pageSize).Take(pageSize)
                    .Select(l => new StatusLogDto
                    {
                         SlCode = l.SlCode, SlDate = l.SlDate, SlCategory = l.SlCategory, SlDescription = l.SlDescription,
                         SlSerie = l.SlSerie, StlQty = l.StlQty, SlStatus = l.SlStatus, SlCondition = l.SlCondition, SlComment = l.SlComment
                    }).ToListAsync();
               return new() { Page = page, PageSize = pageSize, TotalCount = total, TotalPages = (int)Math.Ceiling(total / (double)pageSize), Items = items };
          }

          public async Task<PagedResultDto<AssignmentLogDto>> GetAssignmentLogsAsync(int page, int pageSize, string search, string category)
          {
               var q = _context.AssignmentLogs.Where(l => (category == "" || l.AlCategory == category) &&
                    (search == "" || l.AlDescription.Contains(search) || l.AlSerie!.Contains(search) || l.ConsName!.Contains(search)));
               var total = await q.CountAsync();
               var items = await q.OrderByDescending(l => l.AlDate).ThenByDescending(l => l.AlCode)
                    .Skip((page - 1) * pageSize).Take(pageSize)
                    .Select(l => new AssignmentLogDto
                    {
                         AlCode = l.AlCode, StoCode = l.StoCode, AlDate = l.AlDate, EmpCode = l.EmpCode, Scode = l.Scode,
                         ConsType = l.ConsType, ConsName = l.ConsName, AlCategory = l.AlCategory, AlDescription = l.AlDescription,
                         AlSerie = l.AlSerie, AssQty = l.AssQty, AlCondition = l.AlCondition, AlStatus = l.AlStatus, AlComment = l.AlComment
                    }).ToListAsync();
               return new() { Page = page, PageSize = pageSize, TotalCount = total, TotalPages = (int)Math.Ceiling(total / (double)pageSize), Items = items };
          }

          public async Task<bool> ReassignStockAsync(int stockOutCode, string newConsigneeType, string newConsigneeName)
          {
               var stockOut = await _context.StockOuts.FirstOrDefaultAsync(s => s.StoCode == stockOutCode);
               if (stockOut == null)
                    return false;

               if (stockOut.StoStatus != "Assignation")
                    throw new InvalidOperationException("Seul un article assigné peut être réassigné.");

               var next = StockOutService.CopyOf(stockOut, "Assignation");
               next.ConsType = newConsigneeType;
               next.ConsName = newConsigneeName;
               next.EmpCode = next.Scode = null;
               await StockOutService.ResolveConsigneeAsync(_context, next);

               // Le premier rend, le second reçoit : le solde du stock ne bouge pas et
               // le journal des assignations montre les deux.
               stockOut.StoStatus = "Remise";
               _context.StockOuts.Add(StockOutService.CopyOf(stockOut, "Remise"));
               await _context.SaveChangesAsync();
               _context.StockOuts.Add(next);
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<int> GetAvailableStockQuantityAsync(string category, string description) =>
               await _context.StockLogs
                    .Where(l => l.StkCategory == category && l.StkDescription.Contains(description))
                    .SumAsync(l => l.StkIn - l.StkOut);

          public async Task<bool> IsStockAvailableAsync(string category, string serie) =>
               await _context.StockLogs
                    .Where(l => l.StkCategory == category && (l.WpSerie == serie || l.EqSerie == serie || l.VhVin == serie))
                    .SumAsync(l => l.StkIn - l.StkOut) > 0;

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

     }
}