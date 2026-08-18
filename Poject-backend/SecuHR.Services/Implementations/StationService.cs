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
     public class StationService : BaseService<Station, CreateStationDto, UpdateStationDto, StationResponseDto>, IStationService
     {
          public StationService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<StationResponseDto> GetStationByCodeAsync(string code)
          {
               var station = await _dbSet
                   .Include(s => s.Address)
                   .FirstOrDefaultAsync(s => s.Scode == code);

               if (station == null)
                    throw new KeyNotFoundException($"Le poste '{code}' n'existe pas.");

               return _mapper.Map<StationResponseDto>(station);
          }

          public async Task<PagedResultDto<StationResponseDto>> GetStationsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(s => s.Address)
                   .Where(s => s.Status == status);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StationResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StationResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<StationResponseDto>> GetStationsByBranchAsync(int branchId, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(s => s.Address)
                   .Where(s => s.BranchId == branchId);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<StationResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<StationResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateStationStatusAsync(string scode, string status)
          {
               var station = await _dbSet.FindAsync(scode);
               if (station == null)
                    return false;

               station.Status = status;
               station.UpdatedAt = DateTime.UtcNow;

               if (status == "Fermé")
               {
                    station.ClosureDate = DateTime.UtcNow;
               }

               _dbSet.Update(station);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetEmployeeCountAtStationAsync(string scode)
          {
               var count = await _context.EmployeeAssignments
                   .CountAsync(ea => ea.StationCode == scode && ea.AssStatus == "Actif");

               return count;
          }

          public async Task<bool> AssignEmployeeToStationAsync(string empCode, string scode)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               var station = await _dbSet
                   .FirstOrDefaultAsync(s => s.Scode == scode && s.Status == "Actif");

               if (station == null)
                    throw new KeyNotFoundException("Poste non trouvé ou inactif.");

               // Désactiver les anciennes affectations
               var oldAssignments = await _context.EmployeeAssignments
                   .Where(ea => ea.EmpCode == empCode && ea.AssStatus == "Actif")
                   .ToListAsync();

               foreach (var old in oldAssignments)
               {
                    old.AssStatus = "Inactif";
                    old.UpdatedAt = DateTime.UtcNow;
               }

               // Créer la nouvelle affectation
               var assignment = new EmployeeAssignment
               {
                    EmpCode = empCode,
                    StationCode = scode,
                    AssDate = DateTime.UtcNow,
                    AssStatus = "Actif",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeAssignments.AddAsync(assignment);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> RemoveEmployeeFromStationAsync(string empCode, string scode)
          {
               var assignment = await _context.EmployeeAssignments
                   .FirstOrDefaultAsync(ea => ea.EmpCode == empCode && ea.StationCode == scode && ea.AssStatus == "Actif");

               if (assignment == null)
                    return false;

               assignment.AssStatus = "Inactif";
               assignment.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          protected override async Task BeforeCreateAsync(Station entity, CreateStationDto createDto)
          {
               var exists = await IsDuplicateAsync(s => s.Scode == createDto.Scode);
               if (exists)
                    throw new InvalidOperationException("Un poste avec ce code existe déjà.");

               // La colonne 'Saddress' (adresse dénormalisée) est NOT NULL en base mais n'est
               // jamais fournie par CreateStationDto - on la calcule à partir de l'adresse liée
               // (SaddressCode) si disponible, sinon chaîne vide pour respecter la contrainte.
               if (createDto.SaddressCode.HasValue)
               {
                    var address = await _context.Addresses.FindAsync(createDto.SaddressCode.Value);
                    entity.Saddress = address?.CompleteAddress ?? "";
               }
               else
               {
                    entity.Saddress = "";
               }
          }
     }
}