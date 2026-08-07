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
     public class BranchService : BaseService<Branch, CreateBranchDto, UpdateBranchDto, BranchResponseDto>, IBranchService
     {
          public BranchService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<BranchResponseDto> GetBranchByNameAsync(string name)
          {
               var branch = await _dbSet
                   .FirstOrDefaultAsync(b => b.BranchName == name);

               if (branch == null)
                    throw new KeyNotFoundException($"La branche '{name}' n'existe pas.");

               return _mapper.Map<BranchResponseDto>(branch);
          }

          public async Task<PagedResultDto<BranchResponseDto>> GetBranchesByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet.Where(b => b.BranchStatus == status);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<BranchResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<BranchResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateBranchStatusAsync(int branchId, string status)
          {
               var branch = await _dbSet.FindAsync(branchId);
               if (branch == null)
                    return false;

               branch.BranchStatus = status;
               branch.UpdatedAt = DateTime.UtcNow;

               _dbSet.Update(branch);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ConnectToBranchAsync(int branchId)
          {
               // Vérifier si la branche existe
               var branch = await _dbSet.FindAsync(branchId);
               if (branch == null)
                    return false;

               // La logique de connexion est gérée par l'application
               return true;
          }

          public async Task<int> GetActiveBranchesCountAsync()
          {
               return await _dbSet.CountAsync(b => b.BranchStatus == "Actif");
          }

          public async Task<PagedResultDto<BranchResponseDto>> GetBranchesWithDepartmentsAsync(int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(b => b.Departments)
                   .Where(b => b.BranchStatus == "Actif");

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<BranchResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<BranchResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(Branch entity, CreateBranchDto createDto)
          {
               // Vérifier les doublons
               var exists = await IsDuplicateAsync(b => b.BranchName == createDto.BranchName);
               if (exists)
                    throw new InvalidOperationException("Une branche avec ce nom existe déjà.");
          }
     }
}