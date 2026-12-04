using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Compensation;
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

          // A deduction without its formulas is unreadable: the screens have to
          // tell a scale that withholds something from one that was created and
          // never filled in, and the base implementation returns neither.
          public override async Task<PagedResultDto<DeductibleResponseDto>> GetAllAsync(
              int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(d => d.Formulas).AsQueryable();

               if (!string.IsNullOrEmpty(filter))
                    query = ApplyFilter(query, filter);

               if (!string.IsNullOrEmpty(search))
                    query = ApplySearch(query, search);

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(d => d.DeductCode)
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

          public override async Task<DeductibleResponseDto> GetByIdAsync(object id)
          {
               var deductible = await _dbSet
                   .Include(d => d.Formulas)
                   .FirstOrDefaultAsync(d => d.DeductCode == (int)id);

               if (deductible == null)
                    throw new KeyNotFoundException($"L'entité avec l'ID {id} n'existe pas.");

               return _mapper.Map<DeductibleResponseDto>(deductible);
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

               // A deduction the employer bears never touches the payslip.
               if (!DeductionScale.BorneByEmployee(deductible.DeductBearer))
                    return 0;

               // The scale lives in SecuHR.Core so that the payroll run and this
               // endpoint can never drift apart on what a deduction costs.
               return DeductionScale.AmountFor(deductible, salary);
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