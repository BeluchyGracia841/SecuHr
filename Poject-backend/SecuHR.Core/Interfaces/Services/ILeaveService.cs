using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des congés
     /// </summary>
     public interface ILeaveService : IBaseService<CreateLeaveDto, UpdateLeaveDto, LeaveResponseDto>
     {
          Task<LeaveResponseDto> GetLeaveByNameAsync(string name);
          Task<PagedResultDto<LeaveResponseDto>> GetLeavesByPaymentTermAsync(string pmtTerm, int page = 1, int pageSize = 10);
          Task<int> GetMaxLeaveDurationAsync(string leaveCode);
          Task<bool> IsLeavePaidAsync(string leaveCode);
          Task<decimal> CalculateLeaveAllocationAsync(string leaveCode, int monthsWorked);
     }
}