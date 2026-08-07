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
     public class OvertimeService : BaseService<Overtime, CreateOvertimeDto, UpdateOvertimeDto, OvertimeResponseDto>, IOvertimeService
     {
          public OvertimeService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<OvertimeResponseDto> GetOvertimeByAbrevAsync(string abrev)
          {
               var overtime = await _dbSet
                   .FirstOrDefaultAsync(o => o.OtAbrev == abrev);

               if (overtime == null)
                    throw new KeyNotFoundException($"Le type d'heures supplémentaires '{abrev}' n'existe pas.");

               return _mapper.Map<OvertimeResponseDto>(overtime);
          }

          public async Task<decimal> CalculateOvertimeHoursAsync(string otAbrev, int actualHours)
          {
               var overtime = await _dbSet
                   .FirstOrDefaultAsync(o => o.OtAbrev == otAbrev);

               if (overtime == null)
                    throw new KeyNotFoundException("Type d'heures supplémentaires non trouvé.");

               var overtimeHours = 0;

               if (overtime.OtFreq == "chaque jour")
               {
                    // Heures supplémentaires calculées par jour
                    overtimeHours = Math.Max(0, actualHours - overtime.OtAppTime);
               }
               else // chaque semaine
               {
                    // Heures supplémentaires calculées par semaine
                    overtimeHours = Math.Max(0, actualHours - (overtime.OtAppTime * 7));
               }

               return overtimeHours;
          }

          public async Task<decimal> CalculateOvertimePayAsync(string otAbrev, decimal baseRate, int hours)
          {
               var overtime = await _dbSet
                   .FirstOrDefaultAsync(o => o.OtAbrev == otAbrev);

               if (overtime == null)
                    throw new KeyNotFoundException("Type d'heures supplémentaires non trouvé.");

               var overtimeHours = await CalculateOvertimeHoursAsync(otAbrev, hours);
               return overtimeHours * baseRate * overtime.OtRate;
          }

          public async Task<PagedResultDto<OvertimeResponseDto>> GetOvertimesByScheduleAsync(string scheduleName, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(o => o.ScheduleName.Contains(scheduleName));

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<OvertimeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<OvertimeResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(Overtime entity, CreateOvertimeDto createDto)
          {
               var exists = await IsDuplicateAsync(o => o.OtAbrev == createDto.OtAbrev);
               if (exists)
                    throw new InvalidOperationException("Ce code d'heures supplémentaires existe déjà.");
          }
     }
}