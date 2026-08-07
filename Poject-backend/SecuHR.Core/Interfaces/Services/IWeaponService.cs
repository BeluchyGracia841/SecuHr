using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des armes
     /// </summary>
     public interface IWeaponService : IBaseService<CreateWeaponDto, UpdateWeaponDto, WeaponResponseDto>
     {
          Task<WeaponResponseDto> GetWeaponBySerieAsync(string serie);
          Task<PagedResultDto<WeaponResponseDto>> GetWeaponsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<PagedResultDto<WeaponResponseDto>> GetWeaponsByTypeAsync(string type, int page = 1, int pageSize = 10);
          Task<bool> UpdateWeaponStatusAsync(string serie, string status);
          Task<bool> AssignWeaponToEmployeeAsync(string serie, string empCode);
          Task<bool> ReturnWeaponToStockAsync(string serie);
          Task<bool> ScrapWeaponAsync(string serie);
          Task<int> GetWeaponCountByStatusAsync(string status);
          Task<int> GetWeaponCountByTypeAsync(string type);
     }
}