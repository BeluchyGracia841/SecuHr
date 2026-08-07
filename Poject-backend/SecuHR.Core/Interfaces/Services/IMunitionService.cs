using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des munitions
     /// </summary>
     public interface IMunitionService : IBaseService<CreateMunitionDto, UpdateMunitionDto, MunitionResponseDto>
     {
          Task<PagedResultDto<MunitionResponseDto>> GetMunitionsByCaliberAsync(string caliber, int page = 1, int pageSize = 10);
          Task<PagedResultDto<MunitionResponseDto>> GetMunitionsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateMunitionStatusAsync(int mntCode, string status);
          Task<int> GetTotalMunitionQuantityAsync();
          Task<int> GetMunitionQuantityByCaliberAsync(string caliber);
          Task<bool> ConsumeMunitionAsync(int mntCode, int quantity);
          Task<bool> AddMunitionStockAsync(int mntCode, int quantity);
     }
}