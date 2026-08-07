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
     public class FunctionService : BaseService<Function, CreateFunctionDto, UpdateFunctionDto, FunctionResponseDto>, IFunctionService
     {
          public FunctionService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<FunctionResponseDto> GetFunctionByNameAsync(string name)
          {
               var function = await _dbSet
                   .FirstOrDefaultAsync(f => f.FuncName == name);

               if (function == null)
                    throw new KeyNotFoundException($"La fonction '{name}' n'existe pas.");

               return _mapper.Map<FunctionResponseDto>(function);
          }

          public async Task<bool> IsFunctionInUseAsync(int funcCode)
          {
               // Vérifier si la fonction est utilisée par des employés
               var isUsed = await _context.EmployeePromotions
                   .AnyAsync(p => p.FunctCode == funcCode);

               return isUsed;
          }

          public async Task<int> GetEmployeeCountByFunctionAsync(int funcCode)
          {
               // Compter les employés avec cette fonction
               var count = await _context.EmployeePromotions
                   .CountAsync(p => p.FunctCode == funcCode);

               return count;
          }

          public async Task<PagedResultDto<FunctionResponseDto>> GetFunctionsWithEmployeeCountAsync(int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Select(f => new { Function = f, Count = _context.EmployeePromotions.Count(p => p.FunctCode == f.FuncCode) });

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               var result = items.Select(x =>
               {
                    var dto = _mapper.Map<FunctionResponseDto>(x.Function);
                    return dto;
               }).ToList();

               return new PagedResultDto<FunctionResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = result
               };
          }

          protected override async Task BeforeCreateAsync(Function entity, CreateFunctionDto createDto)
          {
               var exists = await IsDuplicateAsync(f => f.FuncName == createDto.FuncName);
               if (exists)
                    throw new InvalidOperationException("Une fonction avec ce nom existe déjà.");
          }
     }
}