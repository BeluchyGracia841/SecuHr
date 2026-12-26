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

               stockOut.StoStatus = "Remise";
               _dbSet.Add(CopyOf(stockOut, "Remise"));
               await SetItemStatusAsync(stockOut, "En stock");
               await _context.SaveChangesAsync();
               return true;
          }

          public static StockOut CopyOf(StockOut o, string reason) => new()
          {
               StoDate = DateTime.UtcNow, StoCategory = o.StoCategory, StoDescription = o.StoDescription,
               StoReason = reason, StoStatus = reason, StoSerie = o.StoSerie, WpSerie = o.WpSerie, EqSerie = o.EqSerie,
               VhVin = o.VhVin, MntCode = o.MntCode, MatCode = o.MatCode, StoQty = o.StoQty, StoCondition = o.StoCondition,
               ConsType = o.ConsType, ConsName = o.ConsName, EmpCode = o.EmpCode, Scode = o.Scode, BranchId = o.BranchId
          };

          private async Task<int> GetAvailableStockAsync(string category, string description, string? serie)
          {
               var log = _context.StockLogs.Where(l => l.StkCategory == category);

               // Un article à numéro de série se compte seul.
               if (!string.IsNullOrEmpty(serie))
                    return await log.Where(l => l.WpSerie == serie || l.EqSerie == serie || l.VhVin == serie)
                         .SumAsync(l => l.StkIn - l.StkOut);

               return await log.Where(l => l.StkDescription == description).SumAsync(l => l.StkIn - l.StkOut);
          }

          protected override async Task BeforeCreateAsync(StockOut entity, CreateStockOutDto createDto)
          {
               if (entity.StoQty <= 0)
                    throw new InvalidOperationException("La quantité doit être supérieure à zéro.");
               if (entity.StoReason is not ("Assignation" or "Mise au rancart"))
                    throw new InvalidOperationException("Motif invalide : Assignation ou Mise au rancart. Une remise se fait depuis l'article assigné.");
               entity.StoStatus = entity.StoReason;
               entity.StoSerie = entity.WpSerie ?? entity.EqSerie ?? entity.VhVin ?? entity.StoSerie;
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
                    await ResolveConsigneeAsync(_context, entity);
               }
          }

          /// <summary>Vérifie le consignataire et relie l'employé ou le poste à son nom.</summary>
          public static async Task ResolveConsigneeAsync(SecurHRDbContext db, StockOut o)
          {
               if (o.ConsType == "Employé")
               {
                    var name = o.ConsName ?? "";
                    var e = await db.EmployeePis.FirstOrDefaultAsync(x => x.EmpStatus == "Actif" &&
                         (o.EmpCode != null && o.EmpCode != "" ? x.EmpCode == o.EmpCode
                              : x.EmpCode == name || x.EmpLastname + ", " + x.EmpFirstname == name || x.EmpFirstname + " " + x.EmpLastname == name))
                         ?? throw new KeyNotFoundException("Employé non trouvé ou inactif.");
                    o.EmpCode = e.EmpCode;
                    o.Scode = null;
                    o.ConsName = $"{e.EmpLastname}, {e.EmpFirstname}";
               }
               else if (o.ConsType == "Poste d'affectation")
               {
                    var name = o.ConsName ?? "";
                    var st = await db.Stations.FirstOrDefaultAsync(x =>
                         o.Scode != null && o.Scode != "" ? x.Scode == o.Scode : x.Sname == name || x.Scode == name)
                         ?? throw new KeyNotFoundException("Poste non trouvé.");
                    o.Scode = st.Scode;
                    o.EmpCode = null;
                    o.ConsName = st.Sname;
               }
               else if (string.IsNullOrWhiteSpace(o.ConsName))
                    throw new InvalidOperationException("Le nom du consignataire est requis.");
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

          // Les journaux sont tenus par StockLedger ; reste le statut de l'article.
          protected override async Task AfterCreateAsync(StockOut entity, CreateStockOutDto createDto)
          {
               await SetItemStatusAsync(entity, entity.StoReason == "Remise" ? "En stock" : entity.StoReason);
               await _context.SaveChangesAsync();
          }

          private async Task SetItemStatusAsync(StockOut o, string status)
          {
               if (!string.IsNullOrEmpty(o.WpSerie) && await _context.Weapons.FindAsync(o.WpSerie) is { } weapon) weapon.WpStatus = status;
               if (!string.IsNullOrEmpty(o.EqSerie) && await _context.Equipments.FindAsync(o.EqSerie) is { } equipment) equipment.EqStatus = status;
               if (!string.IsNullOrEmpty(o.VhVin) && await _context.Vehicles.FindAsync(o.VhVin) is { } vehicle) vehicle.VhStatus = status;
          }

          public override Task<PagedResultDto<StockOutResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "") =>
               PageAsync(_dbSet.Where(s => (search == "" || s.StoDescription.Contains(search) || s.StoSerie!.Contains(search) || s.ConsName!.Contains(search)) &&
                                           (filter == "" || s.StoCategory == filter || s.StoStatus == filter || s.StoReason == filter))
                    .OrderByDescending(s => s.StoDate).ThenByDescending(s => s.StoCode), page, pageSize);

          protected override async Task BeforeUpdateAsync(StockOut entity, UpdateStockOutDto dto)
          {
               var original = _context.Entry(entity).OriginalValues;
               if (dto.StoDate.HasValue) entity.StoDate = dto.StoDate.Value;
               if (dto.StoQty.HasValue)
               {
                    if (dto.StoQty <= 0)
                         throw new InvalidOperationException("La quantité doit être supérieure à zéro.");
                    if (!string.IsNullOrEmpty(entity.StoSerie) && dto.StoQty != 1)
                         throw new InvalidOperationException("Un article à numéro de série compte pour un.");
                    var extra = dto.StoQty.Value - original.GetValue<int>(nameof(entity.StoQty));
                    if (entity.StoReason != "Remise" && extra > await GetAvailableStockAsync(
                              original.GetValue<string>(nameof(entity.StoCategory)), original.GetValue<string>(nameof(entity.StoDescription)), null))
                         throw new InvalidOperationException("Stock insuffisant.");
                    entity.StoQty = dto.StoQty.Value;
               }
               // Ce qui identifie le mouvement ne change pas : une remise ou une
               // réassignation est un nouveau mouvement.
               entity.StoDescription = original.GetValue<string>(nameof(entity.StoDescription));
               entity.StoReason = original.GetValue<string>(nameof(entity.StoReason));
               entity.StoStatus = original.GetValue<string>(nameof(entity.StoStatus));
               entity.StoCondition = original.GetValue<string>(nameof(entity.StoCondition));
          }

     }
}