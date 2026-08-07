using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecuHR.Interfaces;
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
     public class ScheduleService : BaseService<Schedule, CreateScheduleDto, UpdateScheduleDto, ScheduleResponseDto>, IScheduleService
     {
          public ScheduleService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<ScheduleResponseDto> GetScheduleByAbrevAsync(string abrev)
          {
               var schedule = await _dbSet
                   .FirstOrDefaultAsync(s => s.SchedAbrev == abrev);

               if (schedule == null)
                    throw new KeyNotFoundException($"L'horaire avec l'abréviation '{abrev}' n'existe pas.");

               return _mapper.Map<ScheduleResponseDto>(schedule);
          }

          public async Task<bool> IsScheduleInUseAsync(string schedName)
          {
               var isUsed = await _context.EmployeeSchedules
                   .AnyAsync(es => es.SchedName == schedName);

               return isUsed;
          }

          public async Task<decimal> CalculateRegularHoursAsync(string schedName, int daysWorked)
          {
               var schedule = await _dbSet
                   .FirstOrDefaultAsync(s => s.SchedName == schedName);

               if (schedule == null)
                    throw new KeyNotFoundException("Horaire non trouvé.");

               var hoursPerDay = (decimal)(schedule.SchedEndTime - schedule.SchedStartTime).TotalHours;
               return hoursPerDay * daysWorked;
          }

          public async Task<bool> ValidateScheduleTimeAsync(TimeSpan startTime, TimeSpan endTime)
          {
               // Vérifier que l'heure de début est avant l'heure de fin
               if (startTime >= endTime)
                    return false;

               // Vérifier que l'heure de début n'est pas dans le futur
               var now = DateTime.Now.TimeOfDay;
               if (startTime > now)
                    return false;

               return true;
          }

          public async Task<PagedResultDto<ScheduleResponseDto>> GetSchedulesWithOvertimeAsync(int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.OvertimeStatus == "Applicable");

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<ScheduleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<ScheduleResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(Schedule entity, CreateScheduleDto createDto)
          {
               var exists = await IsDuplicateAsync(s => s.SchedName == createDto.SchedName);
               if (exists)
                    throw new InvalidOperationException("Un horaire avec ce nom existe déjà.");

               var existsAbrev = await IsDuplicateAsync(s => s.SchedAbrev == createDto.SchedAbrev);
               if (existsAbrev)
                    throw new InvalidOperationException("Un horaire avec cette abréviation existe déjà.");
          }
     }
}