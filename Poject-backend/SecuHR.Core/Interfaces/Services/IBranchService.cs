using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des branches/agences
     /// </summary>
     public interface IBranchService : IBaseService<CreateBranchDto, UpdateBranchDto, BranchResponseDto>
     {
          Task<BranchResponseDto> GetBranchByNameAsync(string name);
          Task<PagedResultDto<BranchResponseDto>> GetBranchesByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateBranchStatusAsync(int branchId, string status);
          Task<bool> ConnectToBranchAsync(int branchId);
          Task<int> GetActiveBranchesCountAsync();
          Task<PagedResultDto<BranchResponseDto>> GetBranchesWithDepartmentsAsync(int page = 1, int pageSize = 10);
     }
}