using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des heures supplémentaires
     /// </summary>
     public interface IOvertimeService : IBaseService<CreateOvertimeDto, UpdateOvertimeDto, OvertimeResponseDto>
     {
          Task<OvertimeResponseDto> GetOvertimeByAbrevAsync(string abrev);
          Task<decimal> CalculateOvertimeHoursAsync(string otAbrev, int actualHours);
          Task<decimal> CalculateOvertimePayAsync(string otAbrev, decimal baseRate, int hours);
          Task<PagedResultDto<OvertimeResponseDto>> GetOvertimesByScheduleAsync(string scheduleName, int page = 1, int pageSize = 10);
     }
}