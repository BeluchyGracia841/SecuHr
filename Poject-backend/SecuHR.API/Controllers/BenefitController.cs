using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize]
     public class BenefitController : BaseApiController
     {
          private readonly IBenefitService _benefitService;

          public BenefitController(IBenefitService benefitService)
          {
               _benefitService = benefitService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _benefitService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _benefitService.GetByIdAsync(id);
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
                    var result = await _benefitService.GetBenefitByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("{id}/employee-count")]
          public async Task<IActionResult> GetEmployeeCount(int id)
          {
               var result = await _benefitService.GetEmployeeCountWithBenefitAsync(id);
               return ApiResponse(result);
          }

          [HttpPost]
          [Authorize(Roles = "super_admin,admin")]
          public async Task<IActionResult> Create([FromBody] CreateBenefitDto createDto)
          {
               try
               {
                    var result = await _benefitService.CreateAsync(createDto);
                    return ApiCreated(result, "Bénéfice créé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = "super_admin,admin")]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateBenefitDto updateDto)
          {
               try
               {
                    var result = await _benefitService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Bénéfice mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = "super_admin")]
          public async Task<IActionResult> Delete(int id)
          {
               try
               {
                    var result = await _benefitService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Bénéfice supprimé avec succès");
                    return ApiNotFound("Bénéfice non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }
}
