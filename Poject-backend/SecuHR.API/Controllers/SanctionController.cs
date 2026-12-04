using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SanctionRead)]
     public class SanctionController : BaseApiController
     {
          private readonly ISanctionService _sanctionService;

          public SanctionController(ISanctionService sanctionService)
          {
               _sanctionService = sanctionService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _sanctionService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(string id)
          {
               try
               {
                    var result = await _sanctionService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("name/{name}")]
          public async Task<IActionResult> GetByName(string name)
          {
               try
               {
                    var result = await _sanctionService.GetSanctionByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("employee/{empCode}/count")]
          public async Task<IActionResult> GetCountForEmployee(string empCode)
          {
               var result = await _sanctionService.GetSanctionCountForEmployeeAsync(empCode);
               return ApiResponse(result);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SanctionWrite)]
          public async Task<IActionResult> Create([FromBody] CreateSanctionDto createDto)
          {
               try
               {
                    var result = await _sanctionService.CreateAsync(createDto);
                    return ApiCreated(result, "Sanction créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SanctionWrite)]
          public async Task<IActionResult> Update(string id, [FromBody] UpdateSanctionDto updateDto)
          {
               try
               {
                    var result = await _sanctionService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Sanction mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string id)
          {
               try
               {
                    var result = await _sanctionService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Sanction supprimée avec succès");
                    return ApiNotFound("Sanction non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
