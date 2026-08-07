using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des congés des employés
     /// </summary>
     public interface IEmployeeLeaveService : IBaseService<CreateEmployeeLeaveDto, UpdateEmployeeLeaveDto, EmployeeLeaveResponseDto>
     {
          Task<PagedResultDto<EmployeeLeaveResponseDto>> GetLeavesForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<EmployeeLeaveBalResponseDto> GetLeaveBalanceForEmployeeAsync(string empCode);
          Task<bool> RequestLeaveAsync(string empCode, CreateEmployeeLeaveDto leaveDto);
          Task<bool> ApproveLeaveAsync(int leaveCode);
          Task<bool> RejectLeaveAsync(int leaveCode, string reason);
          Task<bool> CancelLeaveAsync(int leaveCode);
          Task<decimal> CalculateLeaveAllocationAsync(string empCode);
          Task<bool> UpdateLeaveBalanceAsync(string empCode);
          Task<PagedResultDto<EmployeeLeaveResponseDto>> GetPendingLeavesAsync(int page = 1, int pageSize = 10);
          Task<int> GetEmployeesOnLeaveAsync(System.DateTime date);
     }
}