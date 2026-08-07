using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class FormulaService : BaseService<Formula, CreateFormulaDto, UpdateFormulaDto, FormulaResponseDto>, IFormulaService
     {
          public FormulaService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<FormulaResponseDto> GetFormulaByDeductibleAsync(int deductCode)
          {
               var formula = await _dbSet
                   .FirstOrDefaultAsync(f => f.DeductCode == deductCode);

               if (formula == null)
                    throw new KeyNotFoundException($"Aucune formule trouvée pour le déductible {deductCode}.");

               return _mapper.Map<FormulaResponseDto>(formula);
          }

          public async Task<decimal> CalculateFormulaValueAsync(int formulaCode, decimal baseValue)
          {
               var formula = await _dbSet
                   .FirstOrDefaultAsync(f => f.FormCode == formulaCode);

               if (formula == null)
                    throw new KeyNotFoundException("Formule non trouvée.");

               decimal result = 0;

               if (formula.AppPercent.HasValue)
               {
                    result = baseValue * (formula.AppPercent.Value / 100);
               }
               else if (formula.AppValue.HasValue)
               {
                    result = formula.AppValue.Value;
               }

               return result;
          }

          public async Task<bool> ValidateFormulaAsync(int formulaCode)
          {
               var formula = await _dbSet
                   .FirstOrDefaultAsync(f => f.FormCode == formulaCode);

               if (formula == null)
                    return false;

               // Vérifier que la formule a au moins une valeur définie
               if (!formula.AppPercent.HasValue && !formula.AppValue.HasValue)
                    return false;

               // Vérifier que les paramètres sont valides
               if (formula.Parameter == "compris entre" && !formula.ParamValue2.HasValue)
                    return false;

               return true;
          }

          public async Task<bool> IsFormulaInUseAsync(int formulaCode)
          {
               var formula = await _dbSet
                   .FirstOrDefaultAsync(f => f.FormCode == formulaCode);

               if (formula == null)
                    return false;

               // Vérifier si la formule est utilisée par des employés
               var isUsed = await _context.EmployeeDeductibles
                   .AnyAsync(ed => ed.DeductCode == formula.DeductCode);

               return isUsed;
          }

          protected override async Task BeforeCreateAsync(Formula entity, CreateFormulaDto createDto)
          {
               // Vérifier qu'une formule pour ce déductible n'existe pas déjà
               var exists = await _dbSet
                   .AnyAsync(f => f.DeductCode == createDto.DeductCode);

               if (exists)
                    throw new InvalidOperationException("Une formule existe déjà pour ce déductible.");
          }
     }
}