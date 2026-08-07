using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des formules de calcul
     /// </summary>
     public interface IFormulaService : IBaseService<CreateFormulaDto, UpdateFormulaDto, FormulaResponseDto>
     {
          Task<FormulaResponseDto> GetFormulaByDeductibleAsync(int deductCode);
          Task<decimal> CalculateFormulaValueAsync(int formulaCode, decimal baseValue);
          Task<bool> ValidateFormulaAsync(int formulaCode);
          Task<bool> IsFormulaInUseAsync(int formulaCode);
     }
}