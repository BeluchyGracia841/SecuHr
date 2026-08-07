using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des adresses
     /// </summary>
     public interface IAddressService : IBaseService<CreateAddressDto, UpdateAddressDto, AddressResponseDto>
     {
          Task<AddressResponseDto> GetAddressByCategoryAsync(string category);
          Task<string> GetCompleteAddressAsync(int addressCode);
          Task<bool> IsAddressInUseAsync(int addressCode);
          Task<PagedResultDto<AddressResponseDto>> GetAddressesByCityAsync(string city, int page = 1, int pageSize = 10);
          Task<PagedResultDto<AddressResponseDto>> GetAddressesByCountryAsync(string country, int page = 1, int pageSize = 10);
     }
}