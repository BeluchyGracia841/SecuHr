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
     public class DepartmentService : BaseService<Department, CreateDepartmentDto, UpdateDepartmentDto, DepartmentResponseDto>, IDepartmentService
     {
          public DepartmentService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PagedResultDto<DepartmentResponseDto>> GetDepartmentsByBranchAsync(int branchId, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(d => d.Branch)
                   .Where(d => d.BranchId == branchId);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<DepartmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<DepartmentResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<DepartmentResponseDto>> GetDepartmentsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(d => d.Branch)
                   .Where(d => d.DeptStatus == status);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<DepartmentResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<DepartmentResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateDepartmentStatusAsync(int deptCode, string status)
          {
               var department = await _dbSet.FindAsync(deptCode);
               if (department == null)
                    return false;

               department.DeptStatus = status;
               department.UpdatedAt = DateTime.UtcNow;

               _dbSet.Update(department);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AssignDepartmentLeadAsync(int deptCode, string leadName)
          {
               var department = await _dbSet.FindAsync(deptCode);
               if (department == null)
                    return false;

               department.DeptLead = leadName;
               department.UpdatedAt = DateTime.UtcNow;

               _dbSet.Update(department);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<int> GetDepartmentEmployeeCountAsync(int deptCode)
          {
               // Compter les employés dans ce département
               // Note: Ceci suppose une relation entre Department et Employee
               return await _context.EmployeePis
                   .CountAsync(e => e.BranchId == deptCode && e.EmpStatus == "Actif");
          }

          protected override async Task BeforeCreateAsync(Department entity, CreateDepartmentDto createDto)
          {
               var exists = await IsDuplicateAsync(d => d.DeptName == createDto.DeptName && d.BranchId == createDto.BranchId);
               if (exists)
                    throw new InvalidOperationException("Un département avec ce nom existe déjà dans cette branche.");
          }
     }
}