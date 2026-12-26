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
     public class EmployeeAssignmentService : BaseService<EmployeeAssignment, CreateEmployeeAssignmentDto, UpdateEmployeeAssignmentDto, EmployeeAssignmentResponseDto>, IEmployeeAssignmentService
     {
          public EmployeeAssignmentService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          /// <summary>Liste de tous les employés, avec recherche par nom ou code.</summary>
          public override Task<PagedResultDto<EmployeeAssignmentResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(x => x.Employee).Include(x => x.Station).AsQueryable();
               if (!string.IsNullOrWhiteSpace(search))
                    query = query.Where(x => x.EmpCode.Contains(search) ||
                         (x.Employee.EmpFirstname + " " + x.Employee.EmpLastname + " " + x.Employee.EmpFirstname).Contains(search));
               if (!string.IsNullOrWhiteSpace(filter))
                    query = query.Where(x => x.AssStatus == filter);
               return PageAsync(query.OrderByDescending(x => x.AssDate).ThenBy(x => x.EmpCode), page, pageSize);
          }

          public async Task<PagedResultDto<EmployeeAssignmentResponseDto>> GetAssignmentsForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(a => a.Station)
                   .Include(a => a.Employee)
                   .Where(a => a.EmpCode == empCode)
                   .OrderByDescending(a => a.AssDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeAssignmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeAssignmentResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EmployeeAssignmentResponseDto>> GetAssignmentsForStationAsync(string stationCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(a => a.Station)
                   .Include(a => a.Employee)
                   .Where(a => a.StationCode == stationCode)
                   .OrderByDescending(a => a.AssDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeAssignmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeAssignmentResponseDto>>(items)
               };
          }

          public async Task<EmployeeAssignmentResponseDto> GetCurrentAssignmentForEmployeeAsync(string empCode)
          {
               var assignment = await _dbSet
                   .Include(a => a.Station)
                   .Include(a => a.Employee)
                   .FirstOrDefaultAsync(a => a.EmpCode == empCode && a.AssStatus == "Actif");

               if (assignment == null)
                    throw new KeyNotFoundException($"Aucune affectation active trouvée pour l'employé {empCode}.");

               return _mapper.Map<EmployeeAssignmentResponseDto>(assignment);
          }

          public async Task<bool> AssignEmployeeToStationAsync(string empCode, string stationCode, DateTime assDate)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               var station = await _context.Stations
                   .FirstOrDefaultAsync(s => s.Scode == stationCode && s.Status == "Actif");

               if (station == null)
                    throw new KeyNotFoundException("Poste non trouvé ou inactif.");

               // Désactiver les anciennes affectations
               var oldAssignments = await _dbSet
                   .Where(a => a.EmpCode == empCode && a.AssStatus == "Actif")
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
                    StationCode = stationCode,
                    AssDate = assDate,
                    AssStatus = "Actif",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _dbSet.AddAsync(assignment);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> EndAssignmentAsync(int assCode)
          {
               var assignment = await _dbSet.FindAsync(assCode);
               if (assignment == null)
                    return false;

               if (assignment.AssStatus != "Actif")
                    return false;

               assignment.AssStatus = "Inactif";
               assignment.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ReassignEmployeeAsync(string empCode, string newStationCode, DateTime newDate)
          {
               // Désactiver l'ancienne affectation
               var currentAssignment = await _dbSet
                   .FirstOrDefaultAsync(a => a.EmpCode == empCode && a.AssStatus == "Actif");

               if (currentAssignment != null)
               {
                    currentAssignment.AssStatus = "Inactif";
                    currentAssignment.UpdatedAt = DateTime.UtcNow;
               }

               // Créer la nouvelle affectation
               return await AssignEmployeeToStationAsync(empCode, newStationCode, newDate);
          }

          public async Task<int> GetEmployeesAtStationAsync(string stationCode)
          {
               var count = await _dbSet
                   .CountAsync(a => a.StationCode == stationCode && a.AssStatus == "Actif");

               return count;
          }

          public async Task<bool> IsEmployeeAssignedAsync(string empCode)
          {
               var isAssigned = await _dbSet
                   .AnyAsync(a => a.EmpCode == empCode && a.AssStatus == "Actif");

               return isAssigned;
          }

          protected override async Task BeforeCreateAsync(EmployeeAssignment entity, CreateEmployeeAssignmentDto createDto)
          {
               // Vérifier que l'employé n'a pas déjà une affectation active
               var hasActive = await _dbSet
                   .AnyAsync(a => a.EmpCode == entity.EmpCode && a.AssStatus == "Actif");

               if (hasActive)
                    throw new InvalidOperationException("L'employé a déjà une affectation active.");
          }

          // AssDate est ignoré par AutoMapper dans UpdateEmployeeAssignmentDto ->
          // EmployeeAssignment (voir MappingProfile) car la conversion Nullable<T> -> T
          // empêche la condition ForAllMembers de détecter correctement une valeur omise.
          // On l'applique donc ici manuellement, à partir du DTO original (non muté).
          protected override Task BeforeUpdateAsync(EmployeeAssignment entity, UpdateEmployeeAssignmentDto updateDto)
          {
               if (updateDto.AssDate.HasValue)
                    entity.AssDate = updateDto.AssDate.Value;

               return Task.CompletedTask;
          }
     }
}