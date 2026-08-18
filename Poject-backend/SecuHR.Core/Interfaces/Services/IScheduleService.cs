using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des horaires
     /// </summary>
     public interface IScheduleService : IBaseService<CreateScheduleDto, UpdateScheduleDto, ScheduleResponseDto>
     {
          Task<ScheduleResponseDto> GetScheduleByAbrevAsync(string abrev);
          Task<bool> IsScheduleInUseAsync(string schedName);
          Task<decimal> CalculateRegularHoursAsync(string schedName, int daysWorked);
          Task<bool> ValidateScheduleTimeAsync(TimeSpan startTime, TimeSpan endTime);
          Task<PagedResultDto<ScheduleResponseDto>> GetSchedulesWithOvertimeAsync(int page = 1, int pageSize = 10);
     }
}
