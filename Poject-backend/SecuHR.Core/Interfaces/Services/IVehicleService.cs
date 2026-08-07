using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des véhicules
     /// </summary>
     public interface IVehicleService : IBaseService<CreateVehicleDto, UpdateVehicleDto, VehicleResponseDto>
     {
          Task<VehicleResponseDto> GetVehicleByVinAsync(string vin);
          Task<PagedResultDto<VehicleResponseDto>> GetVehiclesByTypeAsync(string type, int page = 1, int pageSize = 10);
          Task<PagedResultDto<VehicleResponseDto>> GetVehiclesByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateVehicleStatusAsync(string vin, string status);
          Task<bool> AssignVehicleToStationAsync(string vin, string stationCode);
          Task<bool> ReturnVehicleToStockAsync(string vin);
          Task<int> GetVehicleCountByTypeAsync(string type);
     }
}