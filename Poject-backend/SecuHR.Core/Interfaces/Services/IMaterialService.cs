using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des matériels
     /// </summary>
     public interface IMaterialService : IBaseService<CreateMaterialDto, UpdateMaterialDto, MaterialResponseDto>
     {
          Task<PagedResultDto<MaterialResponseDto>> GetMaterialsByTypeAsync(string type, int page = 1, int pageSize = 10);
          Task<PagedResultDto<MaterialResponseDto>> GetMaterialsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateMaterialStatusAsync(int matCode, string status);
          Task<int> GetTotalMaterialQuantityAsync();
          Task<bool> ConsumeMaterialAsync(int matCode, int quantity);
          Task<bool> AddMaterialStockAsync(int matCode, int quantity);
     }
}