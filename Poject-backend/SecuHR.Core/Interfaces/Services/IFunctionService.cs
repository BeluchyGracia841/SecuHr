using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des fonctions/postes
     /// </summary>
     public interface IFunctionService : IBaseService<CreateFunctionDto, UpdateFunctionDto, FunctionResponseDto>
     {
          Task<FunctionResponseDto> GetFunctionByNameAsync(string name);
          Task<bool> IsFunctionInUseAsync(int funcCode);
          Task<int> GetEmployeeCountByFunctionAsync(int funcCode);
          Task<PagedResultDto<FunctionResponseDto>> GetFunctionsWithEmployeeCountAsync(int page = 1, int pageSize = 10);
     }
}