using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des départements
     /// </summary>
     public interface IDepartmentService : IBaseService<CreateDepartmentDto, UpdateDepartmentDto, DepartmentResponseDto>
     {
          Task<PagedResultDto<DepartmentResponseDto>> GetDepartmentsByBranchAsync(int branchId, int page = 1, int pageSize = 10);
          Task<PagedResultDto<DepartmentResponseDto>> GetDepartmentsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateDepartmentStatusAsync(int deptCode, string status);
          Task<bool> AssignDepartmentLeadAsync(int deptCode, string leadName);
          Task<int> GetDepartmentEmployeeCountAsync(int deptCode);
     }
}