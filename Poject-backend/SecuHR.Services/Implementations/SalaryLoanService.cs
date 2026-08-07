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
     public class SalaryLoanService : BaseService<SalaryLoan, CreateSalaryLoanDto, UpdateSalaryLoanDto, SalaryLoanResponseDto>, ISalaryLoanService
     {
          public SalaryLoanService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<SalaryLoanResponseDto> GetLoanByNameAsync(string name)
          {
               var loan = await _dbSet
                   .FirstOrDefaultAsync(l => l.SlName == name);

               if (loan == null)
                    throw new KeyNotFoundException($"Le prêt '{name}' n'existe pas.");

               return _mapper.Map<SalaryLoanResponseDto>(loan);
          }

          public async Task<PagedResultDto<SalaryLoanResponseDto>> GetLoansByCategoryAsync(string category, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(l => l.SlCategory == category);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<SalaryLoanResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<SalaryLoanResponseDto>>(items)
               };
          }

          public async Task<bool> IsEmployeeEligibleForLoanAsync(string empCode, int loanCode)
          {
               var loan = await _dbSet.FindAsync(loanCode);
               if (loan == null)
                    return false;

               // Vérifier si l'employé existe
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    return false;

               // Vérifier si l'employé a déjà des prêts actifs
               var activeLoans = await _context.EmployeeLoans
                   .CountAsync(el => el.EmpCode == empCode && el.EmpLnStatus == "Actif");

               // Un employé ne peut pas avoir plus de 2 prêts actifs
               if (activeLoans >= 2)
                    return false;

               // Vérifier si le prêt est éligible selon les conditions définies
               if (!string.IsNullOrEmpty(loan.SlEligibility))
               {
                    // Logique de validation basée sur la description d'éligibilité
                    // À implémenter selon les règles métier
               }

               return true;
          }

          public async Task<decimal> CalculateLoanInterestAsync(int loanCode, decimal amount, int term)
          {
               var loan = await _dbSet.FindAsync(loanCode);
               if (loan == null)
                    throw new KeyNotFoundException("Type de prêt non trouvé.");

               // Taux d'intérêt par défaut : 5% par an
               decimal interestRate = 0.05m;

               // Logique de calcul d'intérêt selon le type de prêt
               if (loan.SlCategory == "Prêt Externe")
                    interestRate = 0.08m; // 8% pour les prêts externes

               // Intérêt total = Montant * Taux * (Terme / 12)
               var interest = amount * interestRate * (term / 12m);

               return Math.Round(interest, 2);
          }

          public async Task<int> GetActiveLoanCountForEmployeeAsync(string empCode)
          {
               var count = await _context.EmployeeLoans
                   .CountAsync(el => el.EmpCode == empCode && el.EmpLnStatus == "Actif");

               return count;
          }

          protected override async Task BeforeCreateAsync(SalaryLoan entity, CreateSalaryLoanDto createDto)
          {
               var exists = await IsDuplicateAsync(l => l.SlName == createDto.SlName);
               if (exists)
                    throw new InvalidOperationException("Un prêt avec ce nom existe déjà.");
          }
     }
}