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
     public class MunitionService : BaseService<Munition, CreateMunitionDto, UpdateMunitionDto, MunitionResponseDto>, IMunitionService
     {
          public MunitionService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PagedResultDto<MunitionResponseDto>> GetMunitionsByCaliberAsync(string caliber, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(m => m.MntCaliber == caliber)
                   .OrderBy(m => m.MntPackage);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<MunitionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<MunitionResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<MunitionResponseDto>> GetMunitionsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(m => m.MntStatus == status)
                   .OrderBy(m => m.MntCaliber);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<MunitionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<MunitionResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateMunitionStatusAsync(int mntCode, string status)
          {
               var munition = await _dbSet.FindAsync(mntCode);
               if (munition == null)
                    return false;

               munition.MntStatus = status;
               munition.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetTotalMunitionQuantityAsync()
          {
               var total = await _dbSet
                   .SumAsync(m => m.MntCode);

               return total;
          }

          public async Task<int> GetMunitionQuantityByCaliberAsync(string caliber)
          {
               var total = await _dbSet
                   .Where(m => m.MntCaliber == caliber)
                   .SumAsync(m => m.MntCode);

               return total;
          }

          public async Task<bool> ConsumeMunitionAsync(int mntCode, int quantity)
          {
               var munition = await _dbSet.FindAsync(mntCode);
               if (munition == null)
                    return false;

               if (munition.MntStatus != "En stock")
                    throw new InvalidOperationException("Les munitions ne sont pas disponibles.");

               if (quantity <= 0)
                    throw new InvalidOperationException("La quantité doit être supérieure à zéro.");

               // Créer une sortie de stock
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Munition",
                    StoDescription = $"Cartouche {munition.MntCaliber}",
                    StoReason = "Assignation",
                    MntCode = mntCode,
                    StoQty = quantity,
                    StoCondition = munition.MntCondition,
                    StoStatus = "Assignation",
                    BranchId = munition.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               var available = await _context.StockLogs
                   .Where(l => l.StkCategory == stockOut.StoCategory && l.StkDescription == stockOut.StoDescription)
                   .SumAsync(l => l.StkIn - l.StkOut);
               if (quantity > available)
                    throw new InvalidOperationException($"Stock insuffisant : {available} disponible(s).");

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddMunitionStockAsync(int mntCode, int quantity)
          {
               var munition = await _dbSet.FindAsync(mntCode);
               if (munition == null)
                    return false;

               if (quantity <= 0)
                    throw new InvalidOperationException("La quantité doit être supérieure à zéro.");

               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Munition",
                    SteName = $"Cartouche {munition.MntCaliber}",
                    MntCode = mntCode,
                    SteQty = quantity,
                    SteCondition = munition.MntCondition,
                    SteStatus = "En stock",
                    BranchId = munition.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockEntries.AddAsync(stockEntry);
               await _context.SaveChangesAsync();

               return true;
          }

          protected override async Task AfterCreateAsync(Munition entity, CreateMunitionDto createDto)
          {
               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Munition",
                    SteName = $"Cartouche {entity.MntCaliber}",
                    MntCode = entity.MntCode,
                    SteQty = 0, // Quantité initiale par défaut
                    SteCondition = entity.MntCondition,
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