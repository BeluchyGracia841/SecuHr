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
     public class MaterialService : BaseService<Material, CreateMaterialDto, UpdateMaterialDto, MaterialResponseDto>, IMaterialService
     {
          public MaterialService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PagedResultDto<MaterialResponseDto>> GetMaterialsByTypeAsync(string type, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(m => m.MatType.Contains(type))
                   .OrderBy(m => m.MatType);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<MaterialResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<MaterialResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<MaterialResponseDto>> GetMaterialsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(m => m.MatStatus == status)
                   .OrderBy(m => m.MatType);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<MaterialResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<MaterialResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateMaterialStatusAsync(int matCode, string status)
          {
               var material = await _dbSet.FindAsync(matCode);
               if (material == null)
                    return false;

               material.MatStatus = status;
               material.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetTotalMaterialQuantityAsync()
          {
               var total = await _dbSet
                   .SumAsync(m => m.MatCode);

               return total;
          }

          public async Task<bool> ConsumeMaterialAsync(int matCode, int quantity)
          {
               var material = await _dbSet.FindAsync(matCode);
               if (material == null)
                    return false;

               if (material.MatStatus != "En stock")
                    throw new InvalidOperationException("Le matériel n'est pas disponible.");

               if (quantity <= 0)
                    throw new InvalidOperationException("La quantité doit être supérieure à zéro.");

               // Créer une sortie de stock
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Autres matériels",
                    StoDescription = material.MatType,
                    StoReason = "Assignation",
                    MatCode = matCode,
                    StoQty = quantity,
                    StoCondition = material.MatCondition,
                    StoStatus = "Assignation",
                    BranchId = material.BranchId,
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

          public async Task<bool> AddMaterialStockAsync(int matCode, int quantity)
          {
               var material = await _dbSet.FindAsync(matCode);
               if (material == null)
                    return false;

               if (quantity <= 0)
                    throw new InvalidOperationException("La quantité doit être supérieure à zéro.");

               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Autres matériels",
                    SteName = material.MatType,
                    MatCode = matCode,
                    SteQty = quantity,
                    SteCondition = material.MatCondition,
                    SteStatus = "En stock",
                    BranchId = material.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockEntries.AddAsync(stockEntry);
               await _context.SaveChangesAsync();

               return true;
          }

          protected override async Task AfterCreateAsync(Material entity, CreateMaterialDto createDto)
          {
               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Autres matériels",
                    SteName = entity.MatType,
                    MatCode = entity.MatCode,
                    SteQty = 0,
                    SteCondition = entity.MatCondition,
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