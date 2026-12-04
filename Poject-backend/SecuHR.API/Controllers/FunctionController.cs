using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.SettingsRead)]
     public class FunctionController : BaseApiController
     {
          private readonly IFunctionService _functionService;

          public FunctionController(IFunctionService functionService)
          {
               _functionService = functionService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _functionService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _functionService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("by-name/{name}")]
          public async Task<IActionResult> GetByName(string name)
          {
               try
               {
                    var result = await _functionService.GetFunctionByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/in-use")]
          public async Task<IActionResult> IsInUse(int id)
          {
               var isInUse = await _functionService.IsFunctionInUseAsync(id);
               return ApiResponse(new { IsInUse = isInUse });
          }

          [HttpGet("{id}/employee-count")]
          public async Task<IActionResult> GetEmployeeCount(int id)
          {
               var count = await _functionService.GetEmployeeCountByFunctionAsync(id);
               return ApiResponse(new { Count = count });
          }

          [HttpGet("with-employee-count")]
          public async Task<IActionResult> GetWithEmployeeCount([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _functionService.GetFunctionsWithEmployeeCountAsync(page, pageSize);
               return ApiResponse(result);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Create([FromBody] CreateFunctionDto createDto)
          {
               try
               {
                    var result = await _functionService.CreateAsync(createDto);
                    return ApiCreated(result, "Fonction créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SettingsWrite)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateFunctionDto updateDto)
          {
               try
               {
                    var result = await _functionService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Fonction mise à jour avec succès");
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
                    var result = await _functionService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Fonction supprimée avec succès");
                    return ApiNotFound("Fonction non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}