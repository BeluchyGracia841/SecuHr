using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class StockOutService : BaseService<StockOut, CreateStockOutDto, UpdateStockOutDto, StockOutResponseDto>, IStockOutService
     {
          public StockOutService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByCategoryAsync(string category, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.StoCategory == category)
                   .OrderByDescending(s => s.StoDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockOutResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockOutResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByReasonAsync(string reason, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.StoReason == reason)
                   .OrderByDescending(s => s.StoDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockOutResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockOutResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByDateRangeAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.StoDate >= startDate && s.StoDate <= endDate)
                   .OrderByDescending(s => s.StoDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockOutResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockOutResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByConsigneeAsync(string consigneeName, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.ConsName.Contains(consigneeName))
                   .OrderByDescending(s => s.StoDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockOutResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockOutResponseDto>>(items)
               };
          }

          public async Task<int> GetTotalStockOutsByCategoryAsync(string category)
          {
               var total = await _dbSet
                   .Where(s => s.StoCategory == category)
                   .SumAsync(s => s.StoQty);

               return total;
          }

          public async Task<int> GetStockOutsByReasonCountAsync(string reason)
          {
               var count = await _dbSet
                   .CountAsync(s => s.StoReason == reason);

               return count;
          }

          public async Task<bool> ValidateStockOutAsync(int stoCode)
          {
               var stockOut = await _dbSet.FindAsync(stoCode);
               if (stockOut == null)
                    return false;

               // Vérifier que la quantité est valide
               if (stockOut.StoQty <= 0)
                    return false;

               // Vérifier qu'il y a assez de stock
               var available = await GetAvailableStockAsync(
                   stockOut.StoCategory,
                   stockOut.StoDescription,
                   stockOut.StoSerie);

               if (stockOut.StoQty > available)
                    return false;

               return true;
          }

          public async Task<bool> ReturnStockItemAsync(int stoCode)
          {
               var stockOut = await _dbSet.FindAsync(stoCode);
               if (stockOut == null)
                    return false;

               if (stockOut.StoStatus != "Assignation")
                    throw new InvalidOperationException("Seul un article assigné peut être retourné.");

               // Créer une entrée de stock pour le retour
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = stockOut.StoCategory,
                    SteName = stockOut.StoDescription,
                    SteSerie = stockOut.StoSerie,
                    WpSerie = stockOut.WpSerie,
                    EqSerie = stockOut.EqSerie,
                    VhVin = stockOut.VhVin,
                    MntCode = stockOut.MntCode,
                    MatCode = stockOut.MatCode,
                    SteQty = stockOut.StoQty,
                    SteCondition = stockOut.StoCondition,
                    SteStatus = "En stock",
                    BranchId = stockOut.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockEntries.AddAsync(stockEntry);
               await _context.SaveChangesAsync();

               // Mettre à jour le stock_out
               stockOut.StoStatus = "Remise";
               stockOut.StoReason = "Remise";
               stockOut.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          private async Task<int> GetAvailableStockAsync(string category, string description, string serie)
          {
               var available = await _context.StockEntries
                   .Where(s => s.SteCategory == category &&
                              s.SteName == description &&
                              s.SteStatus == "En stock")
                   .SumAsync(s => s.SteQty);

               // Pour les articles avec numéro de série, chaque article compte pour 1
               if (!string.IsNullOrEmpty(serie))
               {
                    available = await _context.StockEntries
                        .Where(s => s.SteCategory == category &&
                                   s.SteSerie == serie &&
                                   s.SteStatus == "En stock")
                        .SumAsync(s => s.SteQty);
               }

               return available;
          }

          protected override async Task BeforeCreateAsync(StockOut entity, CreateStockOutDto createDto)
          {
               // Valider les champs selon la catégorie
               switch (entity.StoCategory)
               {
                    case "Arme à feu":
                         if (string.IsNullOrEmpty(createDto.WpSerie))
                              throw new InvalidOperationException("Le numéro de série de l'arme est requis.");
                         break;
                    case "Équipement":
                         if (string.IsNullOrEmpty(createDto.EqSerie))
                              throw new InvalidOperationException("Le numéro de série de l'équipement est requis.");
                         break;
                    case "Véhicule":
                         if (string.IsNullOrEmpty(createDto.VhVin))
                              throw new InvalidOperationException("Le VIN du véhicule est requis.");
                         break;
                    case "Munition":
                         if (!createDto.MntCode.HasValue)
                              throw new InvalidOperationException("Le code de la munition est requis.");
                         break;
                    case "Autres matériels":
                         if (!createDto.MatCode.HasValue)
                              throw new InvalidOperationException("Le code du matériel est requis.");
                         break;
               }

               // Valider la quantité disponible
               if (!await ValidateStockAvailabilityAsync(entity))
                    throw new InvalidOperationException("Stock insuffisant.");

               // The condition comes from the item itself, not from the caller: the
               // running balance in status_sum is kept per condition, so issuing an
               // item under a condition it was never received in would open a second
               // balance line and drive it negative.
               var itemCondition = await ResolveItemConditionAsync(entity);
               if (!string.IsNullOrWhiteSpace(itemCondition))
                    entity.StoCondition = itemCondition;

               // Pour Assignation, le consignataire est obligatoire
               if (entity.StoReason == "Assignation")
               {
                    if (string.IsNullOrEmpty(entity.ConsType))
                         throw new InvalidOperationException("Le type de consignataire est requis pour une assignation.");
               }
          }

          /// <summary>
          /// Reads the current condition of the item this stock-out refers to.
          /// Returns null when no item is referenced, leaving the caller's value in
          /// place.
          /// </summary>
          private async Task<string?> ResolveItemConditionAsync(StockOut entity)
          {
               if (!string.IsNullOrEmpty(entity.WpSerie))
                    return await _context.Weapons
                        .Where(w => w.WpSerie == entity.WpSerie)
                        .Select(w => w.WpCondition)
                        .FirstOrDefaultAsync();

               if (!string.IsNullOrEmpty(entity.EqSerie))
                    return await _context.Equipments
                        .Where(e => e.EqSerie == entity.EqSerie)
                        .Select(e => e.EqCondition)
                        .FirstOrDefaultAsync();

               if (!string.IsNullOrEmpty(entity.VhVin))
                    return await _context.Vehicles
                        .Where(v => v.VhVin == entity.VhVin)
                        .Select(v => v.VhCondition)
                        .FirstOrDefaultAsync();

               if (entity.MntCode.HasValue)
                    return await _context.Munitions
                        .Where(m => m.MntCode == entity.MntCode.Value)
                        .Select(m => m.MntCondition)
                        .FirstOrDefaultAsync();

               if (entity.MatCode.HasValue)
                    return await _context.Materials
                        .Where(m => m.MatCode == entity.MatCode.Value)
                        .Select(m => m.MatCondition)
                        .FirstOrDefaultAsync();

               return null;
          }

          private async Task<bool> ValidateStockAvailabilityAsync(StockOut entity)
          {
               var available = await GetAvailableStockAsync(
                   entity.StoCategory,
                   entity.StoDescription,
                   entity.StoSerie);

               return entity.StoQty <= available;
          }

          protected override async Task AfterCreateAsync(StockOut entity, CreateStockOutDto createDto)
          {
               // Mettre à jour le stock_log
               var stockLog = await _context.StockLogs
                   .FirstOrDefaultAsync(sl => sl.StkCategory == entity.StoCategory &&
                                             sl.StkDescription == entity.StoDescription);

               if (stockLog != null)
               {
                    stockLog.StkOut += entity.StoQty;
                    stockLog.StkBal = stockLog.StkInit + stockLog.StkIn - stockLog.StkOut;
                    stockLog.StkOutCategorie = entity.StoReason;
                    stockLog.UpdatedAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();
               }

               // Si c'est une assignation, créer un assignment_log
               if (entity.StoReason == "Assignation")
               {
                    var assignmentLog = new AssignmentLog
                    {
                         StoCode = entity.StoCode,
                         AlDate = entity.StoDate,
                         EmpCode = entity.EmpCode,
                         Scode = entity.Scode,
                         ConsType = entity.ConsType,
                         ConsName = entity.ConsName,
                         AlCategory = entity.StoCategory,
                         AlDescription = entity.StoDescription,
                         AlReason = entity.StoReason,
                         AlSerie = entity.StoSerie,
                         AssQty = entity.StoQty,
                         AlActualStock = entity.StoQty,
                         AlCondition = entity.StoCondition,
                         AlStatus = "Assignation",
                         AlComment = entity.StoComment,
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };

                    await _context.AssignmentLogs.AddAsync(assignmentLog);
                    await _context.SaveChangesAsync();
               }
          }
     }
}