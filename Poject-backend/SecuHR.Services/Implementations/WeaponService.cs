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
     public class WeaponService : BaseService<Weapon, CreateWeaponDto, UpdateWeaponDto, WeaponResponseDto>, IWeaponService
     {
          public WeaponService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<WeaponResponseDto> GetWeaponBySerieAsync(string serie)
          {
               var weapon = await _dbSet
                   .FirstOrDefaultAsync(w => w.WpSerie == serie);

               if (weapon == null)
                    throw new KeyNotFoundException($"L'arme avec le numéro de série '{serie}' n'existe pas.");

               return _mapper.Map<WeaponResponseDto>(weapon);
          }

          public async Task<PagedResultDto<WeaponResponseDto>> GetWeaponsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(w => w.WpStatus == status)
                   .OrderBy(w => w.WpMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<WeaponResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<WeaponResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<WeaponResponseDto>> GetWeaponsByTypeAsync(string type, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(w => w.WpType == type)
                   .OrderBy(w => w.WpMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<WeaponResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<WeaponResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateWeaponStatusAsync(string serie, string status)
          {
               var weapon = await _dbSet.FindAsync(serie);
               if (weapon == null)
                    return false;

               weapon.WpStatus = status;
               weapon.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AssignWeaponToEmployeeAsync(string serie, string empCode)
          {
               var weapon = await _dbSet.FindAsync(serie);
               if (weapon == null)
                    throw new KeyNotFoundException("Arme non trouvée.");

               if (weapon.WpStatus != "En stock")
                    throw new InvalidOperationException("L'arme n'est pas disponible.");

               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               // Mettre à jour le statut de l'arme
               weapon.WpStatus = "Assignation";
               weapon.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Arme à feu",
                    StoDescription = $"{weapon.WpMark} {weapon.WpModel} {weapon.WpCaliber}",
                    StoReason = "Assignation",
                    StoSerie = serie,
                    WpSerie = serie,
                    StoQty = 1,
                    ConsType = "Employé",
                    EmpCode = empCode,
                    ConsName = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                    StoCondition = weapon.WpCondition,
                    StoStatus = "Assignation",
                    BranchId = weapon.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateWeaponStatusAsync(serie, "Assignation");

               return true;
          }

          public async Task<bool> ReturnWeaponToStockAsync(string serie)
          {
               var weapon = await _dbSet.FindAsync(serie);
               if (weapon == null)
                    throw new KeyNotFoundException("Arme non trouvée.");

               if (weapon.WpStatus != "Assignation")
                    throw new InvalidOperationException("L'arme n'est pas assignée.");

               // Mettre à jour le statut de l'arme
               weapon.WpStatus = "En stock";
               weapon.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock pour la remise
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Arme à feu",
                    StoDescription = $"{weapon.WpMark} {weapon.WpModel} {weapon.WpCaliber}",
                    StoReason = "Remise",
                    StoSerie = serie,
                    WpSerie = serie,
                    StoQty = 1,
                    StoCondition = weapon.WpCondition,
                    StoStatus = "Remise",
                    BranchId = weapon.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               // La remise ferme l'assignation et garde le nom de celui qui rend.
               var open = await _context.StockOuts
                   .Where(o => o.WpSerie == serie && o.StoStatus == "Assignation").ToListAsync();
               foreach (var o in open) o.StoStatus = "Remise";
               var last = open.OrderByDescending(o => o.StoDate).FirstOrDefault();
               stockOut.ConsType = last?.ConsType;
               stockOut.ConsName = last?.ConsName;
               stockOut.EmpCode = last?.EmpCode;
               stockOut.Scode = last?.Scode;

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateWeaponStatusAsync(serie, "En stock");

               return true;
          }

          public async Task<bool> ScrapWeaponAsync(string serie)
          {
               var weapon = await _dbSet.FindAsync(serie);
               if (weapon == null)
                    return false;

               weapon.WpStatus = "Mise au rancart";
               weapon.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateWeaponStatusAsync(serie, "Mise au rancart");

               return true;
          }

          public async Task<int> GetWeaponCountByStatusAsync(string status)
          {
               var count = await _dbSet
                   .CountAsync(w => w.WpStatus == status);

               return count;
          }

          public async Task<int> GetWeaponCountByTypeAsync(string type)
          {
               var count = await _dbSet
                   .CountAsync(w => w.WpType == type);

               return count;
          }

          protected override async Task BeforeCreateAsync(Weapon entity, CreateWeaponDto createDto)
          {
               var exists = await IsDuplicateAsync(w => w.WpSerie == createDto.WpSerie);
               if (exists)
                    throw new InvalidOperationException("Une arme avec ce numéro de série existe déjà.");
          }

          protected override async Task AfterCreateAsync(Weapon entity, CreateWeaponDto createDto)
          {
               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Arme à feu",
                    SteName = $"{entity.WpMark} {entity.WpModel} {entity.WpCaliber}",
                    SteSerie = entity.WpSerie,
                    WpSerie = entity.WpSerie,
                    SteQty = 1,
                    SteCondition = entity.WpCondition,
                    SteStatus = "En stock",
                    BranchId = entity.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockEntries.AddAsync(stockEntry);

               await _context.SaveChangesAsync();
          }
     }
}