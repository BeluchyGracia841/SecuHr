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
     public class StockEntryService : BaseService<StockEntry, CreateStockEntryDto, UpdateStockEntryDto, StockEntryResponseDto>, IStockEntryService
     {
          public StockEntryService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PagedResultDto<StockEntryResponseDto>> GetStockEntriesByCategoryAsync(string category, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.SteCategory == category)
                   .OrderByDescending(s => s.SteDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockEntryResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockEntryResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<StockEntryResponseDto>> GetStockEntriesByDateRangeAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.SteDate >= startDate && s.SteDate <= endDate)
                   .OrderByDescending(s => s.SteDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StockEntryResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StockEntryResponseDto>>(items)
               };
          }

          public async Task<int> GetTotalStockEntriesByCategoryAsync(string category)
          {
               var total = await _dbSet
                   .Where(s => s.SteCategory == category)
                   .SumAsync(s => s.SteQty);

               return total;
          }

          public async Task<StockEntryResponseDto> GetLatestStockEntryByCategoryAsync(string category)
          {
               var entry = await _dbSet
                   .Where(s => s.SteCategory == category)
                   .OrderByDescending(s => s.SteDate)
                   .FirstOrDefaultAsync();

               if (entry == null)
                    throw new KeyNotFoundException($"Aucune entrée de stock trouvée pour la catégorie '{category}'.");

               return _mapper.Map<StockEntryResponseDto>(entry);
          }

          public async Task<bool> ValidateStockEntryAsync(int steCode)
          {
               var entry = await _dbSet.FindAsync(steCode);
               if (entry == null)
                    return false;

               // Vérifier que la quantité est valide
               if (entry.SteQty <= 0)
                    return false;

               // Vérifier que la catégorie correspond au type d'article
               if (entry.SteCategory == "Arme à feu" && string.IsNullOrEmpty(entry.WpSerie))
                    return false;

               if (entry.SteCategory == "Équipement" && string.IsNullOrEmpty(entry.EqSerie))
                    return false;

               if (entry.SteCategory == "Véhicule" && string.IsNullOrEmpty(entry.VhVin))
                    return false;

               if (entry.SteCategory == "Munition" && !entry.MntCode.HasValue)
                    return false;

               if (entry.SteCategory == "Autres matériels" && !entry.MatCode.HasValue)
                    return false;

               return true;
          }

          public async Task<int> GetStockQuantityForItemAsync(string category, string description)
          {
               var total = await _dbSet
                   .Where(s => s.SteCategory == category && s.SteName.Contains(description))
                   .SumAsync(s => s.SteQty);

               return total;
          }

          protected override async Task BeforeCreateAsync(StockEntry entity, CreateStockEntryDto createDto)
          {
               // Valider que les champs obligatoires sont remplis selon la catégorie
               switch (entity.SteCategory)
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
                    default:
                         throw new InvalidOperationException("Catégorie de stock invalide.");
               }
          }

          protected override async Task AfterCreateAsync(StockEntry entity, CreateStockEntryDto createDto)
          {
               // Receiving an item records the condition it arrived in, so the item
               // itself carries that condition from now on.
               await AlignItemConditionAsync(entity);
               await _context.SaveChangesAsync();
          }

          public override Task<PagedResultDto<StockEntryResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "") =>
               PageAsync(_dbSet.Where(s => (search == "" || s.SteName.Contains(search) || s.SteSerie!.Contains(search)) &&
                                           (filter == "" || s.SteCategory == filter))
                    .OrderByDescending(s => s.SteDate).ThenByDescending(s => s.SteCode), page, pageSize);

          protected override async Task BeforeUpdateAsync(StockEntry entity, UpdateStockEntryDto dto)
          {
               if (dto.SteDate.HasValue) entity.SteDate = dto.SteDate.Value;
               if (dto.SteQty.HasValue)
               {
                    if (dto.SteQty <= 0)
                         throw new InvalidOperationException("La quantité doit être supérieure à zéro.");
                    if (!string.IsNullOrEmpty(entity.SteSerie) && dto.SteQty != 1)
                         throw new InvalidOperationException("Un article à numéro de série compte pour un.");
                    entity.SteQty = dto.SteQty.Value;
               }
               // Le nom et l'état identifient la ligne de solde : l'état se change par
               // « Changer l'état », qui déplace la quantité d'un état à l'autre.
               var original = _context.Entry(entity).OriginalValues;
               entity.SteName = original.GetValue<string>(nameof(entity.SteName));
               entity.SteCondition = original.GetValue<string>(nameof(entity.SteCondition));
               await Task.CompletedTask;
          }

          private async Task AlignItemConditionAsync(StockEntry entity)
          {
               if (string.IsNullOrWhiteSpace(entity.SteCondition))
                    return;

               if (!string.IsNullOrEmpty(entity.WpSerie))
               {
                    var weapon = await _context.Weapons
                        .FirstOrDefaultAsync(w => w.WpSerie == entity.WpSerie);
                    if (weapon != null)
                    {
                         weapon.WpCondition = entity.SteCondition;
                         weapon.UpdatedAt = DateTime.UtcNow;
                    }
                    return;
               }

               if (!string.IsNullOrEmpty(entity.EqSerie))
               {
                    var equipment = await _context.Equipments
                        .FirstOrDefaultAsync(e => e.EqSerie == entity.EqSerie);
                    if (equipment != null)
                    {
                         equipment.EqCondition = entity.SteCondition;
                         equipment.UpdatedAt = DateTime.UtcNow;
                    }
                    return;
               }

               if (!string.IsNullOrEmpty(entity.VhVin))
               {
                    var vehicle = await _context.Vehicles
                        .FirstOrDefaultAsync(v => v.VhVin == entity.VhVin);
                    if (vehicle != null)
                    {
                         vehicle.VhCondition = entity.SteCondition;
                         vehicle.UpdatedAt = DateTime.UtcNow;
                    }
                    return;
               }

               if (entity.MntCode.HasValue)
               {
                    var munition = await _context.Munitions
                        .FirstOrDefaultAsync(m => m.MntCode == entity.MntCode.Value);
                    if (munition != null)
                    {
                         munition.MntCondition = entity.SteCondition;
                         munition.UpdatedAt = DateTime.UtcNow;
                    }
                    return;
               }

               if (entity.MatCode.HasValue)
               {
                    var material = await _context.Materials
                        .FirstOrDefaultAsync(m => m.MatCode == entity.MatCode.Value);
                    if (material != null)
                    {
                         material.MatCondition = entity.SteCondition;
                         material.UpdatedAt = DateTime.UtcNow;
                    }
               }
          }
     }
}