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
     public class SanctionService : BaseService<Sanction, CreateSanctionDto, UpdateSanctionDto, SanctionResponseDto>, ISanctionService
     {
          public SanctionService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<SanctionResponseDto> GetSanctionByNameAsync(string name)
          {
               var sanction = await _dbSet
                   .FirstOrDefaultAsync(s => s.SancName == name);

               if (sanction == null)
                    throw new KeyNotFoundException($"La sanction '{name}' n'existe pas.");

               return _mapper.Map<SanctionResponseDto>(sanction);
          }

          public async Task<decimal> GetSanctionValueAsync(string sanctionCode)
          {
               var sanction = await _dbSet
                   .FirstOrDefaultAsync(s => s.SancCode == sanctionCode);

               if (sanction == null)
                    throw new KeyNotFoundException("Type de sanction non trouvé.");

               return sanction.SancValue;
          }

          public async Task<int> GetSanctionCountForEmployeeAsync(string empCode)
          {
               var count = await _context.EmployeeSanctions
                   .CountAsync(es => es.EmpCode == empCode);

               return count;
          }

          public async Task<PagedResultDto<SanctionResponseDto>> GetSanctionsWithValueAsync(decimal minValue, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.SancValue >= minValue);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<SanctionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<SanctionResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(Sanction entity, CreateSanctionDto createDto)
          {
               var exists = await IsDuplicateAsync(s => s.SancName == createDto.SancName);
               if (exists)
                    throw new InvalidOperationException("Une sanction avec ce nom existe déjà.");

               var existsCode = await IsDuplicateAsync(s => s.SancCode == createDto.SancCode);
               if (existsCode)
                    throw new InvalidOperationException("Une sanction avec ce code existe déjà.");
          }
     }
}