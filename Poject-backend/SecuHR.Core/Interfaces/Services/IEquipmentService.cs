using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des équipements
     /// </summary>
     public interface IEquipmentService : IBaseService<CreateEquipmentDto, UpdateEquipmentDto, EquipmentResponseDto>
     {
          Task<EquipmentResponseDto> GetEquipmentBySerieAsync(string serie);
          Task<PagedResultDto<EquipmentResponseDto>> GetEquipmentByTypeAsync(string type, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EquipmentResponseDto>> GetEquipmentByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateEquipmentStatusAsync(string serie, string status);
          Task<bool> AssignEquipmentToEmployeeAsync(string serie, string empCode);
          Task<bool> ReturnEquipmentToStockAsync(string serie);
          Task<int> GetEquipmentCountByTypeAsync(string type);
     }
}