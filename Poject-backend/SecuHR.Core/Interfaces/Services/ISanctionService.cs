using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des sanctions
     /// </summary>
     public interface ISanctionService : IBaseService<CreateSanctionDto, UpdateSanctionDto, SanctionResponseDto>
     {
          Task<SanctionResponseDto> GetSanctionByNameAsync(string name);
          Task<decimal> GetSanctionValueAsync(string sanctionCode);
          Task<int> GetSanctionCountForEmployeeAsync(string empCode);
          Task<PagedResultDto<SanctionResponseDto>> GetSanctionsWithValueAsync(decimal minValue, int page = 1, int pageSize = 10);
     }
}