using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;

namespace SecurHR.Services.Implementations
{
     public class DeductibleService : BaseService<Deductible, CreateDeductibleDto, UpdateDeductibleDto, DeductibleResponseDto>, IDeductibleService
     {
          private readonly IFormulaService _formulaService;

          public DeductibleService(
              SecurHRDbContext context,
              IMapper mapper,
              IFormulaService formulaService) : base(context, mapper)
          {
               _formulaService = formulaService;
          }

          public async Task<DeductibleResponseDto> GetDeductibleByAbrevAsync(string abrev)
          {
               var deductible = await _dbSet
                   .Include(d => d.Formulas)
                   .FirstOrDefaultAsync(d => d.DeductAbrev == abrev);

               if (deductible == null)
                    throw new KeyNotFoundException($"Le déductible '{abrev}' n'existe pas.");

               return _mapper.Map<DeductibleResponseDto>(deductible);
          }

          public async Task<PagedResultDto<DeductibleResponseDto>> GetDeductiblesByTypeAsync(string type, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(d => d.Formulas)
                   .Where(d => d.DeductType == type);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<DeductibleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<DeductibleResponseDto>>(items)
               };
          }

          public async Task<decimal> CalculateDeductibleAmountAsync(int deductCode, decimal salary)
          {
               var deductible = await _dbSet
                   .Include(d => d.Formulas)
                   .FirstOrDefaultAsync(d => d.DeductCode == deductCode);

               if (deductible == null)
                    throw new KeyNotFoundException("Déductible non trouvé.");

               if (deductible.Formulas == null || !deductible.Formulas.Any())
                    return 0;

               var totalAmount = 0m;
               var formulas = deductible.Formulas.ToList();

               // Si un seul paramètre à la fois
               if (deductible.AppParameter == "Un seul à la fois")
               {
                    // Trouver la formule applicable
                    foreach (var formula in formulas)
                    {
                         var isApplicable = await IsFormulaApplicableAsync(formula, salary);
                         if (isApplicable)
                         {
                              totalAmount = await CalculateFormulaValueAsync(formula, salary);
                              break;
                         }
                    }
               }
               else // "Tous les paramètres"
               {
                    // Appliquer toutes les formules
                    foreach (var formula in formulas)
                    {
                         if (await IsFormulaApplicableAsync(formula, salary))
                         {
                              totalAmount += await CalculateFormulaValueAsync(formula, salary);
                         }
                    }
               }

               // Si le déductible est supporté par l'employé
               if (deductible.DeductBearer == "Employé")
               {
                    // Le montant est retenu sur le salaire
                    return totalAmount;
               }
               else // "Employeur"
               {
                    // Le montant est à la charge de l'employeur
                    return 0;
               }
          }

          private async Task<bool> IsFormulaApplicableAsync(Formula formula, decimal salary)
          {
               switch (formula.Parameter)
               {
                    case "tout":
                         return true;
                    case "inférieur ou égal à":
                         return salary <= formula.ParamValue1;
                    case "supérieur ou égal à":
                         return salary >= formula.ParamValue1;
                    case "compris entre":
                         return salary >= formula.ParamValue1 && salary <= (formula.ParamValue2 ?? decimal.MaxValue);
                    default:
                         return false;
               }
          }

          private async Task<decimal> CalculateFormulaValueAsync(Formula formula, decimal salary)
          {
               decimal result = 0;

               // Si le pourcentage est défini
               if (formula.AppPercent.HasValue)
               {
                    result = salary * (formula.AppPercent.Value / 100);
               }
               // Si le montant est défini
               else if (formula.AppValue.HasValue)
               {
                    result = formula.AppValue.Value;
               }

               return result;
          }

          public async Task<bool> AddFormulaToDeductibleAsync(int deductCode, CreateFormulaDto formulaDto)
          {
               var deductible = await _dbSet.FindAsync(deductCode);
               if (deductible == null)
                    throw new KeyNotFoundException("Déductible non trouvé.");

               var formula = new Formula
               {
                    DeductCode = deductCode,
                    Parameter = formulaDto.Parameter,
                    ParamValue1 = formulaDto.ParamValue1,
                    ParamValue2 = formulaDto.ParamValue2,
                    AppPercent = formulaDto.AppPercent,
                    AppValue = formulaDto.AppValue,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.Formulas.AddAsync(formula);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> RemoveFormulaFromDeductibleAsync(int formulaCode)
          {
               var formula = await _context.Formulas
                   .FirstOrDefaultAsync(f => f.FormCode == formulaCode);

               if (formula == null)
                    return false;

               _context.Formulas.Remove(formula);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<decimal> CalculateDeductibleWithFormulaAsync(int deductCode, decimal salary)
          {
               return await CalculateDeductibleAmountAsync(deductCode, salary);
          }

          protected override async Task BeforeCreateAsync(Deductible entity, CreateDeductibleDto createDto)
          {
               var exists = await IsDuplicateAsync(d => d.DeductName == createDto.DeductName);
               if (exists)
                    throw new InvalidOperationException("Un déductible avec ce nom existe déjà.");

               var existsAbrev = await IsDuplicateAsync(d => d.DeductAbrev == createDto.DeductAbrev);
               if (existsAbrev)
                    throw new InvalidOperationException("Un déductible avec cette abréviation existe déjà.");
          }

          protected override async Task AfterCreateAsync(Deductible entity, CreateDeductibleDto createDto)
          {
               // Ajouter les formules si elles existent
               if (createDto.Formulas != null && createDto.Formulas.Any())
               {
                    foreach (var formulaDto in createDto.Formulas)
                    {
                         formulaDto.DeductCode = entity.DeductCode;
                         await AddFormulaToDeductibleAsync(entity.DeductCode, formulaDto);
                    }
               }
          }
     }
}