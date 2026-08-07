using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des sanctions des employés
     /// </summary>
     public interface IEmployeeSanctionService : IBaseService<CreateEmployeeSanctionDto, UpdateEmployeeSanctionDto, EmployeeSanctionResponseDto>
     {
          Task<PagedResultDto<EmployeeSanctionResponseDto>> GetSanctionsForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<decimal> GetTotalSanctionsForEmployeeAsync(string empCode);
          Task<bool> ApplySanctionToEmployeeAsync(string empCode, string sanctionCode, System.DateTime sancDate);
          Task<bool> RemoveSanctionFromEmployeeAsync(int sanctionCode);
          Task<int> GetSanctionCountForEmployeeAsync(string empCode);
          Task<PagedResultDto<EmployeeSanctionResponseDto>> GetSanctionsByTypeAsync(string sanctionCode, int page = 1, int pageSize = 10);
     }
}