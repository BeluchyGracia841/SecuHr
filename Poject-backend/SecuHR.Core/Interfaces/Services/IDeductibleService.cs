using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des déductibles
     /// </summary>
     public interface IDeductibleService : IBaseService<CreateDeductibleDto, UpdateDeductibleDto, DeductibleResponseDto>
     {
          Task<DeductibleResponseDto> GetDeductibleByAbrevAsync(string abrev);
          Task<PagedResultDto<DeductibleResponseDto>> GetDeductiblesByTypeAsync(string type, int page = 1, int pageSize = 10);
          Task<decimal> CalculateDeductibleAmountAsync(int deductCode, decimal salary);
          Task<bool> AddFormulaToDeductibleAsync(int deductCode, CreateFormulaDto formulaDto);
          Task<bool> RemoveFormulaFromDeductibleAsync(int formulaCode);
          Task<decimal> CalculateDeductibleWithFormulaAsync(int deductCode, decimal salary);
     }
}