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
     public class EquipmentService : BaseService<Equipment, CreateEquipmentDto, UpdateEquipmentDto, EquipmentResponseDto>, IEquipmentService
     {
          public EquipmentService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<EquipmentResponseDto> GetEquipmentBySerieAsync(string serie)
          {
               var equipment = await _dbSet
                   .FirstOrDefaultAsync(e => e.EqSerie == serie);

               if (equipment == null)
                    throw new KeyNotFoundException($"L'équipement avec le numéro de série '{serie}' n'existe pas.");

               return _mapper.Map<EquipmentResponseDto>(equipment);
          }

          public async Task<PagedResultDto<EquipmentResponseDto>> GetEquipmentByTypeAsync(string type, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(e => e.EqType == type)
                   .OrderBy(e => e.EqMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EquipmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EquipmentResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EquipmentResponseDto>> GetEquipmentByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(e => e.EqStatus == status)
                   .OrderBy(e => e.EqMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EquipmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EquipmentResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateEquipmentStatusAsync(string serie, string status)
          {
               var equipment = await _dbSet.FindAsync(serie);
               if (equipment == null)
                    return false;

               equipment.EqStatus = status;
               equipment.UpdatedAt = DateTime.UtcNow;

               _dbSet.Update(equipment);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               var statusLog = new StatusLog
               {
                    SlDate = DateTime.UtcNow,
                    SlCategory = "Équipement",
                    SlDescription = $"{equipment.EqType} {equipment.EqMark} {equipment.EqModel}",
                    SlSerie = serie,
                    EqSerie = serie,
                    StlQty = 1,
                    SlStatus = status,
                    SlCondition = equipment.EqCondition,
                    BranchId = equipment.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AssignEquipmentToEmployeeAsync(string serie, string empCode)
          {
               var equipment = await _dbSet.FindAsync(serie);
               if (equipment == null)
                    throw new KeyNotFoundException("Équipement non trouvé.");

               if (equipment.EqStatus != "En stock")
                    throw new InvalidOperationException("L'équipement n'est pas disponible.");

               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               // Mettre à jour le statut
               equipment.EqStatus = "Assignation";
               equipment.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Équipement",
                    StoDescription = $"{equipment.EqType} {equipment.EqMark} {equipment.EqModel}",
                    StoReason = "Assignation",
                    StoSerie = serie,
                    EqSerie = serie,
                    StoQty = 1,
                    ConsType = "Employé",
                    EmpCode = empCode,
                    ConsName = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                    StoCondition = equipment.EqCondition,
                    StoStatus = "Assignation",
                    BranchId = equipment.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateEquipmentStatusAsync(serie, "Assignation");

               return true;
          }

          public async Task<bool> ReturnEquipmentToStockAsync(string serie)
          {
               var equipment = await _dbSet.FindAsync(serie);
               if (equipment == null)
                    throw new KeyNotFoundException("Équipement non trouvé.");

               if (equipment.EqStatus != "Assignation")
                    throw new InvalidOperationException("L'équipement n'est pas assigné.");

               equipment.EqStatus = "En stock";
               equipment.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock pour la remise
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Équipement",
                    StoDescription = $"{equipment.EqType} {equipment.EqMark} {equipment.EqModel}",
                    StoReason = "Remise",
                    StoSerie = serie,
                    EqSerie = serie,
                    StoQty = 1,
                    StoCondition = equipment.EqCondition,
                    StoStatus = "Remise",
                    BranchId = equipment.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateEquipmentStatusAsync(serie, "En stock");

               return true;
          }

          public async Task<int> GetEquipmentCountByTypeAsync(string type)
          {
               var count = await _dbSet
                   .CountAsync(e => e.EqType == type);

               return count;
          }

          protected override async Task BeforeCreateAsync(Equipment entity, CreateEquipmentDto createDto)
          {
               var exists = await IsDuplicateAsync(e => e.EqSerie == createDto.EqSerie);
               if (exists)
                    throw new InvalidOperationException("Un équipement avec ce numéro de série existe déjà.");
          }

          protected override async Task AfterCreateAsync(Equipment entity, CreateEquipmentDto createDto)
          {
               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Équipement",
                    SteName = $"{entity.EqType} {entity.EqMark} {entity.EqModel}",
                    SteSerie = entity.EqSerie,
                    EqSerie = entity.EqSerie,
                    SteQty = 1,
                    SteCondition = entity.EqCondition,
                    SteStatus = "En stock",
                    BranchId = entity.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockEntries.AddAsync(stockEntry);

               // Créer un status_log
               var statusLog = new StatusLog
               {
                    SlDate = DateTime.UtcNow,
                    SlCategory = "Équipement",
                    SlDescription = $"{entity.EqType} {entity.EqMark} {entity.EqModel}",
                    SlSerie = entity.EqSerie,
                    EqSerie = entity.EqSerie,
                    StlQty = 1,
                    SlStatus = "En stock",
                    SlCondition = entity.EqCondition,
                    BranchId = entity.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);

               // Créer un stock_log
               var stockLog = new StockLog
               {
                    StkDate = DateTime.UtcNow,
                    StkCategory = "Équipement",
                    StkDescription = $"{entity.EqType} {entity.EqMark} {entity.EqModel}",
                    EqSerie = entity.EqSerie,
                    StkInit = 0,
                    StkIn = 1,
                    StkOut = 0,
                    StkBal = 1,
                    BranchId = entity.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockLogs.AddAsync(stockLog);
               await _context.SaveChangesAsync();
          }
     }
}