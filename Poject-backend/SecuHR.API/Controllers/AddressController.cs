using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.StationRead)]
     public class AddressController : BaseApiController
     {
          private readonly IAddressService _addressService;

          public AddressController(IAddressService addressService)
          {
               _addressService = addressService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _addressService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _addressService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("category/{category}")]
          public async Task<IActionResult> GetByCategory(string category)
          {
               try
               {
                    var result = await _addressService.GetAddressByCategoryAsync(category);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("city/{city}")]
          public async Task<IActionResult> GetByCity(string city, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _addressService.GetAddressesByCityAsync(city, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("country/{country}")]
          public async Task<IActionResult> GetByCountry(string country, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _addressService.GetAddressesByCountryAsync(country, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("{id}/complete")]
          public async Task<IActionResult> GetCompleteAddress(int id)
          {
               try
               {
                    var result = await _addressService.GetCompleteAddressAsync(id);
                    return ApiResponse(new { CompleteAddress = result });
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/in-use")]
          public async Task<IActionResult> IsInUse(int id)
          {
               var result = await _addressService.IsAddressInUseAsync(id);
               return ApiResponse(new { InUse = result });
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.AddressWrite)]
          public async Task<IActionResult> Create([FromBody] CreateAddressDto createDto)
          {
               try
               {
                    var result = await _addressService.CreateAsync(createDto);
                    return ApiCreated(result, "Adresse créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.AddressWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateAddressDto updateDto)
          {
               try
               {
                    var result = await _addressService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Adresse mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(int id)
          {
               try
               {
                    var inUse = await _addressService.IsAddressInUseAsync(id);
                    if (inUse)
                         return ApiBadRequest("Cette adresse est utilisée et ne peut pas être supprimée");

                    var result = await _addressService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Adresse supprimée avec succès");
                    return ApiNotFound("Adresse non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
