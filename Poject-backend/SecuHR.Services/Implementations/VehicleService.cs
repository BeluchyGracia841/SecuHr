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
     public class VehicleService : BaseService<Vehicle, CreateVehicleDto, UpdateVehicleDto, VehicleResponseDto>, IVehicleService
     {
          public VehicleService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<VehicleResponseDto> GetVehicleByVinAsync(string vin)
          {
               var vehicle = await _dbSet
                   .FirstOrDefaultAsync(v => v.VhVin == vin);

               if (vehicle == null)
                    throw new KeyNotFoundException($"Le véhicule avec le VIN '{vin}' n'existe pas.");

               return _mapper.Map<VehicleResponseDto>(vehicle);
          }

          public async Task<PagedResultDto<VehicleResponseDto>> GetVehiclesByTypeAsync(string type, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(v => v.VhType == type)
                   .OrderBy(v => v.VhMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<VehicleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<VehicleResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<VehicleResponseDto>> GetVehiclesByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(v => v.VhStatus == status)
                   .OrderBy(v => v.VhMark);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<VehicleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<VehicleResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateVehicleStatusAsync(string vin, string status)
          {
               var vehicle = await _dbSet.FindAsync(vin);
               if (vehicle == null)
                    return false;

               vehicle.VhStatus = status;
               vehicle.UpdatedAt = DateTime.UtcNow;

               _dbSet.Update(vehicle);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               var statusLog = new StatusLog
               {
                    SlDate = DateTime.UtcNow,
                    SlCategory = "Véhicule",
                    SlDescription = $"{vehicle.VhMark} {vehicle.VhModel} {vehicle.VhYear}",
                    SlSerie = vin,
                    VhVin = vin,
                    StlQty = 1,
                    SlStatus = status,
                    SlCondition = vehicle.VhCondition,
                    BranchId = vehicle.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AssignVehicleToStationAsync(string vin, string stationCode)
          {
               var vehicle = await _dbSet.FindAsync(vin);
               if (vehicle == null)
                    throw new KeyNotFoundException("Véhicule non trouvé.");

               if (vehicle.VhStatus != "En stock")
                    throw new InvalidOperationException("Le véhicule n'est pas disponible.");

               var station = await _context.Stations
                   .FirstOrDefaultAsync(s => s.Scode == stationCode && s.Status == "Actif");

               if (station == null)
                    throw new KeyNotFoundException("Poste non trouvé ou inactif.");

               // Mettre à jour le statut
               vehicle.VhStatus = "Assignation";
               vehicle.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Véhicule",
                    StoDescription = $"{vehicle.VhMark} {vehicle.VhModel} {vehicle.VhYear}",
                    StoReason = "Assignation",
                    StoSerie = vin,
                    VhVin = vin,
                    StoQty = 1,
                    ConsType = "Poste d'affectation",
                    Scode = stationCode,
                    ConsName = station.Sname,
                    StoCondition = vehicle.VhCondition,
                    StoStatus = "Assignation",
                    BranchId = vehicle.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateVehicleStatusAsync(vin, "Assignation");

               return true;
          }

          public async Task<bool> ReturnVehicleToStockAsync(string vin)
          {
               var vehicle = await _dbSet.FindAsync(vin);
               if (vehicle == null)
                    throw new KeyNotFoundException("Véhicule non trouvé.");

               if (vehicle.VhStatus != "Assignation")
                    throw new InvalidOperationException("Le véhicule n'est pas assigné.");

               vehicle.VhStatus = "En stock";
               vehicle.UpdatedAt = DateTime.UtcNow;

               // Créer une sortie de stock pour la remise
               var stockOut = new StockOut
               {
                    StoDate = DateTime.UtcNow,
                    StoCategory = "Véhicule",
                    StoDescription = $"{vehicle.VhMark} {vehicle.VhModel} {vehicle.VhYear}",
                    StoReason = "Remise",
                    StoSerie = vin,
                    VhVin = vin,
                    StoQty = 1,
                    StoCondition = vehicle.VhCondition,
                    StoStatus = "Remise",
                    BranchId = vehicle.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StockOuts.AddAsync(stockOut);
               await _context.SaveChangesAsync();

               // Mettre à jour le status_log
               await UpdateVehicleStatusAsync(vin, "En stock");

               return true;
          }

          public async Task<int> GetVehicleCountByTypeAsync(string type)
          {
               var count = await _dbSet
                   .CountAsync(v => v.VhType == type);

               return count;
          }

          protected override async Task BeforeCreateAsync(Vehicle entity, CreateVehicleDto createDto)
          {
               var exists = await IsDuplicateAsync(v => v.VhVin == createDto.VhVin);
               if (exists)
                    throw new InvalidOperationException("Un véhicule avec ce VIN existe déjà.");
          }

          protected override async Task AfterCreateAsync(Vehicle entity, CreateVehicleDto createDto)
          {
               // Créer une entrée de stock
               var stockEntry = new StockEntry
               {
                    SteDate = DateTime.UtcNow,
                    SteCategory = "Véhicule",
                    SteName = $"{entity.VhMark} {entity.VhModel} {entity.VhYear}",
                    SteSerie = entity.VhVin,
                    VhVin = entity.VhVin,
                    SteQty = 1,
                    SteCondition = entity.VhCondition,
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
                    SlCategory = "Véhicule",
                    SlDescription = $"{entity.VhMark} {entity.VhModel} {entity.VhYear}",
                    SlSerie = entity.VhVin,
                    VhVin = entity.VhVin,
                    StlQty = 1,
                    SlStatus = "En stock",
                    SlCondition = entity.VhCondition,
                    BranchId = entity.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.StatusLogs.AddAsync(statusLog);

               // Créer un stock_log
               var stockLog = new StockLog
               {
                    StkDate = DateTime.UtcNow,
                    StkCategory = "Véhicule",
                    StkDescription = $"{entity.VhMark} {entity.VhModel} {entity.VhYear}",
                    VhVin = entity.VhVin,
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