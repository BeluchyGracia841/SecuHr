using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des postes de travail
     /// </summary>
     public interface IStationService : IBaseService<CreateStationDto, UpdateStationDto, StationResponseDto>
     {
          Task<StationResponseDto> GetStationByCodeAsync(string code);
          Task<PagedResultDto<StationResponseDto>> GetStationsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<PagedResultDto<StationResponseDto>> GetStationsByBranchAsync(int branchId, int page = 1, int pageSize = 10);
          Task<bool> UpdateStationStatusAsync(string scode, string status);
          Task<int> GetEmployeeCountAtStationAsync(string scode);
          Task<bool> AssignEmployeeToStationAsync(string empCode, string scode);
          Task<bool> RemoveEmployeeFromStationAsync(string empCode, string scode);
     }
}