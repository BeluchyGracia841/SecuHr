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
     public class EmployeeSanctionService : BaseService<EmployeeSanction, CreateEmployeeSanctionDto, UpdateEmployeeSanctionDto, EmployeeSanctionResponseDto>, IEmployeeSanctionService
     {
          public EmployeeSanctionService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          /// <summary>Liste de tous les employés, avec recherche par nom ou code.</summary>
          public override Task<PagedResultDto<EmployeeSanctionResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(x => x.Employee).Include(x => x.Sanction).AsQueryable();
               if (!string.IsNullOrWhiteSpace(search))
                    query = query.Where(x => x.EmpCode.Contains(search) ||
                         (x.Employee.EmpFirstname + " " + x.Employee.EmpLastname + " " + x.Employee.EmpFirstname).Contains(search));
               if (!string.IsNullOrWhiteSpace(filter))
                    query = query.Where(x => x.SancCode == filter);
               return PageAsync(query.OrderByDescending(x => x.EmpSancDate).ThenBy(x => x.EmpCode), page, pageSize);
          }

          public async Task<PagedResultDto<EmployeeSanctionResponseDto>> GetSanctionsForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(s => s.Sanction)
                   .Include(s => s.Employee)
                   .Where(s => s.EmpCode == empCode)
                   .OrderByDescending(s => s.EmpSancDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeSanctionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeSanctionResponseDto>>(items)
               };
          }

          public async Task<decimal> GetTotalSanctionsForEmployeeAsync(string empCode)
          {
               var total = await _dbSet
                   .Where(s => s.EmpCode == empCode)
                   .SumAsync(s => s.EmpSancValue);

               return total;
          }

          public async Task<bool> ApplySanctionToEmployeeAsync(string empCode, string sanctionCode, DateTime sancDate)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               var sanction = await _context.Sanctions
                   .FirstOrDefaultAsync(s => s.SancCode == sanctionCode);

               if (sanction == null)
                    throw new KeyNotFoundException("Type de sanction non trouvé.");

               var employeeSanction = new EmployeeSanction
               {
                    EmpCode = empCode,
                    SancCode = sanctionCode,
                    EmpSancDate = sancDate,
                    EmpSancValue = sanction.SancValue,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _dbSet.AddAsync(employeeSanction);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> RemoveSanctionFromEmployeeAsync(int sanctionCode)
          {
               var sanction = await _dbSet.FindAsync(sanctionCode);
               if (sanction == null)
                    return false;

               _dbSet.Remove(sanction);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetSanctionCountForEmployeeAsync(string empCode)
          {
               var count = await _dbSet
                   .CountAsync(s => s.EmpCode == empCode);

               return count;
          }

          public async Task<PagedResultDto<EmployeeSanctionResponseDto>> GetSanctionsByTypeAsync(string sanctionCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(s => s.Sanction)
                   .Include(s => s.Employee)
                   .Where(s => s.SancCode == sanctionCode)
                   .OrderByDescending(s => s.EmpSancDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeSanctionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeSanctionResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(EmployeeSanction entity, CreateEmployeeSanctionDto createDto)
          {
               // Récupérer la valeur de la sanction
               var sanction = await _context.Sanctions
                   .FirstOrDefaultAsync(s => s.SancCode == createDto.SancCode);

               if (sanction != null)
               {
                    entity.EmpSancValue = sanction.SancValue;
               }
          }

          // EmpSancDate/EmpSancValue sont ignorés par AutoMapper dans UpdateEmployeeSanctionDto
          // -> EmployeeSanction (voir MappingProfile) car la conversion Nullable<T> -> T
          // empêche la condition ForAllMembers de détecter correctement une valeur omise.
          // On les applique donc ici manuellement, à partir du DTO original (non muté).
          protected override Task BeforeUpdateAsync(EmployeeSanction entity, UpdateEmployeeSanctionDto updateDto)
          {
               if (updateDto.EmpSancDate.HasValue)
                    entity.EmpSancDate = updateDto.EmpSancDate.Value;

               if (updateDto.EmpSancValue.HasValue)
                    entity.EmpSancValue = updateDto.EmpSancValue.Value;

               return Task.CompletedTask;
          }
     }
}