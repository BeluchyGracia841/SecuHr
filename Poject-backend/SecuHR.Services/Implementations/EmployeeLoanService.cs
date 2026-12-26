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
     public class EmployeeLoanService : BaseService<EmployeeLoan, CreateEmployeeLoanDto, UpdateEmployeeLoanDto, EmployeeLoanResponseDto>, IEmployeeLoanService
     {
          public EmployeeLoanService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          /// <summary>Liste de tous les employés, avec recherche par nom ou code.</summary>
          public override Task<PagedResultDto<EmployeeLoanResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(x => x.Employee).Include(x => x.SalaryLoan).Include(x => x.LoanBalances).AsQueryable();
               if (!string.IsNullOrWhiteSpace(search))
                    query = query.Where(x => x.EmpCode.Contains(search) ||
                         (x.Employee.EmpFirstname + " " + x.Employee.EmpLastname + " " + x.Employee.EmpFirstname).Contains(search));
               if (!string.IsNullOrWhiteSpace(filter))
                    query = query.Where(x => x.EmpLnStatus == filter);
               return PageAsync(query.OrderByDescending(x => x.EmpLnDate).ThenBy(x => x.EmpCode), page, pageSize);
          }

          public async Task<PagedResultDto<EmployeeLoanResponseDto>> GetLoansForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(l => l.SalaryLoan)
                   .Include(l => l.LoanBalances)
                   .Where(l => l.EmpCode == empCode)
                   .OrderByDescending(l => l.EmpLnDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               var result = new List<EmployeeLoanResponseDto>();
               foreach (var item in items)
               {
                    var dto = _mapper.Map<EmployeeLoanResponseDto>(item);
                    result.Add(dto);
               }

               return new PagedResultDto<EmployeeLoanResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = result
               };
          }

          public async Task<EmployeeLoanBalanceDto> GetLoanBalanceAsync(int loanCode)
          {
               var loan = await _dbSet
                   .Include(l => l.LoanBalances)
                   .FirstOrDefaultAsync(l => l.EmpLnCode == loanCode);

               if (loan == null)
                    throw new KeyNotFoundException("Prêt non trouvé.");

               var lastBalance = loan.LoanBalances
                   .OrderByDescending(b => b.CreatedAt)
                   .FirstOrDefault();

               return new EmployeeLoanBalanceDto
               {
                    LoanCode = loan.EmpLnCode,
                    TotalDebt = loan.EmpLnDebt,
                    PaidAmount = loan.LoanBalances.Sum(b => b.AccrPmnt),
                    RemainingBalance = loan.EmpLnDebt - loan.LoanBalances.Sum(b => b.AccrPmnt),
                    RemainingTerms = Math.Max(0, loan.EmpLnTerm - loan.LoanBalances.Count(b => b.AccrPmnt > 0)),
                    NextPayment = loan.EmpLnTlevy,
                    Status = loan.EmpLnStatus
               };
          }

          public async Task<decimal> CalculateLoanPaymentAsync(int loanCode)
          {
               var loan = await _dbSet.FindAsync(loanCode);
               if (loan == null)
                    throw new KeyNotFoundException("Prêt non trouvé.");

               if (loan.EmpLnStatus != "Actif")
                    return 0;

               return loan.EmpLnTlevy;
          }

          public async Task<bool> ProcessLoanPaymentAsync(int loanCode, decimal amount)
          {
               var loan = await _dbSet
                   .Include(l => l.LoanBalances)
                   .FirstOrDefaultAsync(l => l.EmpLnCode == loanCode);

               if (loan == null)
                    return false;

               if (loan.EmpLnStatus != "Actif")
                    return false;

               var lastBalance = loan.LoanBalances
                   .OrderByDescending(b => b.CreatedAt)
                   .FirstOrDefault();

               var currentBalance = lastBalance?.ActualBal ?? loan.EmpLnDebt;

               if (amount > currentBalance)
                    return false;

               // Créer une nouvelle balance
               var balance = new EmployeeLoanBalance
               {
                    EmpLnCode = loanCode,
                    EmpCode = loan.EmpCode,
                    AccrPmnt = amount,
                    PrvBal = currentBalance,
                    ActualBal = currentBalance - amount,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeLoanBalances.AddAsync(balance);

               // Si le solde est zéro, fermer le prêt
               if (balance.ActualBal <= 0)
               {
                    loan.EmpLnStatus = "Fermé";
                    loan.UpdatedAt = DateTime.UtcNow;
               }

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> CloseLoanAsync(int loanCode)
          {
               var loan = await _dbSet.FindAsync(loanCode);
               if (loan == null)
                    return false;

               loan.EmpLnStatus = "Fermé";
               loan.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<decimal> GetTotalOutstandingLoansAsync()
          {
               var activeLoans = await _dbSet
                   .Include(l => l.LoanBalances)
                   .Where(l => l.EmpLnStatus == "Actif")
                   .ToListAsync();

               var total = 0m;
               foreach (var loan in activeLoans)
               {
                    var lastBalance = loan.LoanBalances
                        .OrderByDescending(b => b.CreatedAt)
                        .FirstOrDefault();

                    total += lastBalance?.ActualBal ?? loan.EmpLnDebt;
               }

               return total;
          }

          public async Task<decimal> GetTotalOutstandingLoansForEmployeeAsync(string empCode)
          {
               var activeLoans = await _dbSet
                   .Include(l => l.LoanBalances)
                   .Where(l => l.EmpCode == empCode && l.EmpLnStatus == "Actif")
                   .ToListAsync();

               var total = 0m;
               foreach (var loan in activeLoans)
               {
                    var lastBalance = loan.LoanBalances
                        .OrderByDescending(b => b.CreatedAt)
                        .FirstOrDefault();

                    total += lastBalance?.ActualBal ?? loan.EmpLnDebt;
               }

               return total;
          }

          public async Task<PagedResultDto<EmployeeLoanResponseDto>> GetActiveLoansAsync(int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(l => l.SalaryLoan)
                   .Include(l => l.LoanBalances)
                   .Include(l => l.Employee)
                   .Where(l => l.EmpLnStatus == "Actif")
                   .OrderByDescending(l => l.EmpLnDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               var result = new List<EmployeeLoanResponseDto>();
               foreach (var item in items)
               {
                    var dto = _mapper.Map<EmployeeLoanResponseDto>(item);
                    result.Add(dto);
               }

               return new PagedResultDto<EmployeeLoanResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = result
               };
          }

          public async Task<bool> IsEmployeeEligibleForNewLoanAsync(string empCode)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    return false;

               // Vérifier le nombre de prêts actifs
               var activeLoans = await _dbSet
                   .CountAsync(l => l.EmpCode == empCode && l.EmpLnStatus == "Actif");

               // Maximum 2 prêts actifs
               if (activeLoans >= 2)
                    return false;

               return true;
          }

          protected override async Task BeforeCreateAsync(EmployeeLoan entity, CreateEmployeeLoanDto createDto)
          {
               if (entity.EmpLnGrant <= 0 || entity.EmpLnInterest < 0 || entity.EmpLnTerm <= 0)
                    throw new InvalidOperationException("Le montant et le nombre de prélèvements doivent être supérieurs à zéro.");

               // Calculer la dette totale
               entity.EmpLnDebt = entity.EmpLnGrant + entity.EmpLnInterest;

               // Calculer le prélèvement par période
               if (entity.EmpLnTerm > 0)
               {
                    entity.EmpLnLevy = Math.Round(entity.EmpLnDebt / entity.EmpLnTerm, 2);
               }

               // Si empLnTlevy n'est pas défini, utiliser empLnLevy
               if (entity.EmpLnTlevy == 0)
               {
                    entity.EmpLnTlevy = entity.EmpLnLevy;
               }

               // Vérifier l'éligibilité
               var isEligible = await IsEmployeeEligibleForNewLoanAsync(entity.EmpCode);
               if (!isEligible)
                    throw new InvalidOperationException("L'employé n'est pas éligible pour un nouveau prêt.");

               // Vérifier que le prêt existe
               var loan = await _context.SalaryLoans
                   .FirstOrDefaultAsync(l => l.SlCode == createDto.SlCode);

               if (loan == null)
                    throw new KeyNotFoundException("Type de prêt non trouvé.");
          }

          // EmpLnTlevy est ignoré par AutoMapper dans UpdateEmployeeLoanDto -> EmployeeLoan
          // (voir MappingProfile) car la conversion Nullable<T> -> T empêche la condition
          // ForAllMembers de détecter correctement une valeur omise. On l'applique donc ici
          // manuellement, à partir du DTO original (non muté).
          protected override Task BeforeUpdateAsync(EmployeeLoan entity, UpdateEmployeeLoanDto updateDto)
          {
               if (updateDto.EmpLnTlevy.HasValue)
                    entity.EmpLnTlevy = updateDto.EmpLnTlevy.Value;

               return Task.CompletedTask;
          }

          protected override async Task AfterCreateAsync(EmployeeLoan entity, CreateEmployeeLoanDto createDto)
          {
               // Créer la première balance
               var balance = new EmployeeLoanBalance
               {
                    EmpLnCode = entity.EmpLnCode,
                    EmpCode = entity.EmpCode,
                    AccrPmnt = 0,
                    PrvBal = entity.EmpLnDebt,
                    ActualBal = entity.EmpLnDebt,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeLoanBalances.AddAsync(balance);
               await _context.SaveChangesAsync();
          }
     }
}