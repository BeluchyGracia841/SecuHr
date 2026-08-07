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
     public class BenefitService : BaseService<Benefit, CreateBenefitDto, UpdateBenefitDto, BenefitResponseDto>, IBenefitService
     {
          public BenefitService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<BenefitResponseDto> GetBenefitByNameAsync(string name)
          {
               var benefit = await _dbSet
                   .FirstOrDefaultAsync(b => b.BenefitName == name);

               if (benefit == null)
                    throw new KeyNotFoundException($"Le bénéfice '{name}' n'existe pas.");

               return _mapper.Map<BenefitResponseDto>(benefit);
          }

          public async Task<PagedResultDto<BenefitResponseDto>> GetBenefitsWithEligibilityAsync(string eligibility, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(b => b.BenefitEligibility.Contains(eligibility));

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<BenefitResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<BenefitResponseDto>>(items)
               };
          }

          public async Task<int> GetEmployeeCountWithBenefitAsync(int benefitCode)
          {
               var count = await _context.EmployeeBenefits
                   .CountAsync(eb => eb.BenefitCode == benefitCode);

               return count;
          }

          public async Task<bool> IsBenefitActiveAsync(int benefitCode)
          {
               var benefit = await _dbSet.FindAsync(benefitCode);
               if (benefit == null)
                    return false;

               // Vérifier si le bénéfice est utilisé par au moins un employé
               var isUsed = await _context.EmployeeBenefits
                   .AnyAsync(eb => eb.BenefitCode == benefitCode);

               return isUsed;
          }

          protected override async Task BeforeCreateAsync(Benefit entity, CreateBenefitDto createDto)
          {
               var exists = await IsDuplicateAsync(b => b.BenefitName == createDto.BenefitName);
               if (exists)
                    throw new InvalidOperationException("Un bénéfice avec ce nom existe déjà.");
          }
     }
}