using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Compensation;
using SecurHR.Core.Models;
using SecurHR.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SecurHR.Services.Implementations
{
     public class PayrollService : BaseService<Payroll, CreatePayrollDto, UpdatePayrollDto, PayrollResponseDto>, IPayrollService
     {
          public PayrollService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<PayrollResponseDto> GetPayrollByCodeAsync(string code)
          {
               var payroll = await _dbSet
                   .Include(p => p.EmployeePayrolls)
                       .ThenInclude(ep => ep.Employee)
                   .FirstOrDefaultAsync(p => p.PyrCode == code);

               if (payroll == null)
                    throw new KeyNotFoundException($"La paie '{code}' n'existe pas.");

               return _mapper.Map<PayrollResponseDto>(payroll);
          }

          public async Task<PagedResultDto<PayrollResponseDto>> GetPayrollsByPeriodAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(p => p.PyrStartdate >= startDate && p.PyrEnddate <= endDate)
                   .OrderByDescending(p => p.PyrDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<PayrollResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<PayrollResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<PayrollResponseDto>> GetPayrollsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(p => p.PyrStatus == status)
                   .OrderByDescending(p => p.PyrDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<PayrollResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<PayrollResponseDto>>(items)
               };
          }

          public async Task<bool> GeneratePayrollAsync(CreatePayrollDto payrollDto)
          {
               // Le salaire des employés payés à l'heure/jour est calculé à partir des
               // pointages (Worktimes) déjà enregistrés pour la période : une période
               // future ne peut avoir aucun pointage, ce qui donnerait un salaire brut
               // de 0 pour ces employés. La période doit donc être écoulée.
               if (payrollDto.PyrStartdate.Date > DateTime.UtcNow.Date || payrollDto.PyrEnddate.Date > DateTime.UtcNow.Date)
                    throw new InvalidOperationException("La période de paie ne peut pas être dans le futur.");

               var existingPayroll = await _dbSet
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollDto.PyrCode);

               if (existingPayroll != null)
                    throw new InvalidOperationException("Cette paie existe déjà.");

               var overlappingPayroll = await _dbSet
                   .AnyAsync(p => p.PyrStatus == "En cours" &&
                                  ((p.PyrStartdate <= payrollDto.PyrEnddate && p.PyrEnddate >= payrollDto.PyrStartdate)));

               if (overlappingPayroll)
                    throw new InvalidOperationException("Une paie existe déjà pour cette période.");

               var payroll = new Payroll
               {
                    PyrCode = payrollDto.PyrCode,
                    PyrDate = DateTime.UtcNow,
                    PyrName = payrollDto.PyrName,
                    PyrStartdate = payrollDto.PyrStartdate,
                    PyrEnddate = payrollDto.PyrEnddate,
                    PyrStatus = "En cours",
                    PyrFrequency = PayFrequency.Normalize(payrollDto.PyrFrequency),
                    BranchId = payrollDto.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               // The payroll header and its employee lines are written together: if
               // generating a line fails (an employee with no salary, for instance),
               // the header must not stay behind, or the next attempt would be
               // refused with "Cette paie existe déjà" while showing no employee.
               // The context enables retry on failure, so the transaction has to run
               // inside the execution strategy to stay retriable as one unit.
               var strategy = _context.Database.CreateExecutionStrategy();

               await strategy.ExecuteAsync(async () =>
               {
                    await using var transaction = await _context.Database.BeginTransactionAsync();

                    await _dbSet.AddAsync(payroll);
                    await _context.SaveChangesAsync();

                    await GenerateEmployeePayrollsAsync(payroll.PyrCode);

                    await transaction.CommitAsync();
               });

               return true;
          }

          private async Task GenerateEmployeePayrollsAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    throw new KeyNotFoundException("Paie non trouvée.");

               var employees = await _context.EmployeePis
                   .Include(e => e.Salaries)
                   .Include(e => e.Assignments)
                   .Include(e => e.Worktimes)
                   .Where(e => e.EmpStatus == "Actif")
                   .ToListAsync();

               // A run pays the employees whose salary carries its own frequency.
               // Without this, a fortnightly run would also pay every monthly
               // employee their whole month, twice a month.
               employees = employees
                   .Where(e =>
                   {
                        var salary = e.Salaries
                            .OrderByDescending(s => s.EmpSalSdate)
                            .FirstOrDefault();
                        // No salary at all is not a frequency mismatch: it has to
                        // reach the calculation, which names the employee instead
                        // of quietly paying them nothing.
                        return salary == null ||
                               PayFrequency.Matches(salary.EmpSalFrequency, payroll.PyrFrequency);
                   })
                   .ToList();

               decimal totalGrossSalary = 0;
               decimal totalOtherEarnings = 0;
               decimal totalWithdraws = 0;
               decimal totalNetSalary = 0;

               var employeePayrolls = new List<EmployeePayroll>();

               foreach (var employee in employees)
               {
                    // ✅ CORRIGÉ : Utiliser l'objet SalaryCalculationResult
                    var salaryResult = await CalculateEmployeePayrollAsync(employee.EmpCode, payroll.PyrStartdate, payroll.PyrEnddate);

                    var employeePayroll = new EmployeePayroll
                    {
                         PyCode = payrollCode,
                         EmpCode = employee.EmpCode,
                         EmpyrName = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                         EmpId = employee.EmpId,
                         EmpyrGsalary = salaryResult.GrossSalary,
                         EmpyrOthearnings = salaryResult.OtherEarnings,
                         EmpyrBacklog = 0,
                         EmpyrAllwithdraws = salaryResult.TotalDeductions,
                         EmpyrNsalary = salaryResult.NetSalary,
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };

                    employeePayrolls.Add(employeePayroll);

                    totalGrossSalary += salaryResult.GrossSalary;
                    totalOtherEarnings += salaryResult.OtherEarnings;
                    totalWithdraws += salaryResult.TotalDeductions;
                    totalNetSalary += salaryResult.NetSalary;
               }

               await _context.EmployeePayrolls.AddRangeAsync(employeePayrolls);

               payroll.PyrTgsalary = totalGrossSalary;
               payroll.OtherTearnings = totalOtherEarnings;
               payroll.PyrTwidthdraw = totalWithdraws;
               payroll.PyrTsnalary = totalNetSalary;
               payroll.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();
          }

          // ✅ CORRIGÉ : La méthode retourne maintenant SalaryCalculationResult
          public async Task<SalaryCalculationResult> CalculateEmployeePayrollAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var employee = await _context.EmployeePis
                   .Include(e => e.Salaries)
                   .Include(e => e.Assignments)
                   .Include(e => e.Worktimes)
                   .Include(e => e.Benefits)
                   .Include(e => e.Deductibles)
                   .Include(e => e.Loans)
                   .Include(e => e.Sanctions)
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Calculer le salaire brut
               var currentSalary = employee.Salaries
                   .OrderByDescending(s => s.EmpSalSdate)
                   .FirstOrDefault();

               if (currentSalary == null)
                    throw new InvalidOperationException(
                        $"Aucun salaire défini pour l'employé {employee.EmpCode} " +
                        $"({employee.EmpLastname}, {employee.EmpFirstname}).");

               // A fixed salary is the amount of a whole month, so a fortnightly
               // employee gets half of it per run: two runs make the month, and
               // neither pays it in full. An hourly or daily salary is already
               // tied to what was actually worked, so it is left alone.
               decimal grossSalary =
                    currentSalary.EmpSalAmount / PayFrequency.RunsPerMonth(currentSalary.EmpSalFrequency);

               if (currentSalary.EmpSalType == "Heure")
               {
                    var worktime = employee.Worktimes
                        .Where(w => w.EktPeriodStart >= startDate && w.EktPeriodEnd <= endDate)
                        .Sum(w => w.EktRegtime);

                    grossSalary = worktime * currentSalary.EmpSalAmount;
               }
               else if (currentSalary.EmpSalType == "Jour")
               {
                    var workdays = employee.Worktimes
                        .Where(w => w.EktPeriodStart >= startDate && w.EktPeriodEnd <= endDate)
                        .Sum(w => w.EktWorkdays);

                    grossSalary = workdays * currentSalary.EmpSalAmount;
               }

               // Calculer les autres revenus (bénéfices)
               decimal otherEarnings = 0;
               var benefits = employee.Benefits
                   .Where(b => b.EmpBnfDate >= startDate && b.EmpBnfDate <= endDate && b.EmpBnfPay);

               foreach (var benefit in benefits)
               {
                    otherEarnings += benefit.EmpBnfVal;
               }

               // Calculer les déductions
               decimal totalDeductions = 0;

               // Déductibles saisis à la main pour cet employé et cette période.
               // They win over the scale: an amount typed in is an exception the
               // payroll office decided on, and recomputing it would undo it.
               var deductibles = employee.Deductibles
                   .Where(d => d.EmpDctEdate >= startDate && d.EmpDctEdate <= endDate && d.EmpDctStatus == "Actif")
                   .ToList();

               foreach (var deductible in deductibles)
               {
                    totalDeductions += deductible.EmpDctAmnt;
               }

               // Déductions légales (ONA, impôt sur le revenu...) : the scale is
               // defined once under Paramètres > Déductions and applies to every
               // employee of the branch it was created for, or of every branch
               // when it carries none. Without this the payroll only ever
               // withheld what somebody had typed in by hand, employee by
               // employee and period by period.
               var overriddenCodes = deductibles.Select(d => d.DeductCode).ToHashSet();

               var scales = await _context.Deductibles
                   .Include(d => d.Formulas)
                   .Where(d => d.BranchId == null || d.BranchId == employee.BranchId)
                   .ToListAsync();

               foreach (var scale in scales)
               {
                    if (overriddenCodes.Contains(scale.DeductCode))
                         continue;

                    if (!DeductionScale.BorneByEmployee(scale.DeductBearer))
                         continue;

                    totalDeductions += DeductionScale.AmountFor(scale, grossSalary + otherEarnings);
               }

               // Prêts
               var loans = employee.Loans
                   .Where(l => l.EmpLnDate >= startDate && l.EmpLnDate <= endDate && l.EmpLnStatus == "Actif");

               foreach (var loan in loans)
               {
                    totalDeductions += loan.EmpLnTlevy;
               }

               // Sanctions
               var sanctions = employee.Sanctions
                   .Where(s => s.EmpSancDate >= startDate && s.EmpSancDate <= endDate);

               foreach (var sanction in sanctions)
               {
                    totalDeductions += sanction.EmpSancValue;
               }

               var netSalary = grossSalary + otherEarnings - totalDeductions;

               // ✅ RETOURNE L'OBJET SalaryCalculationResult
               return new SalaryCalculationResult
               {
                    GrossSalary = grossSalary,
                    OtherEarnings = otherEarnings,
                    TotalDeductions = totalDeductions,
                    NetSalary = netSalary
               };
          }

          public async Task<bool> PostPayrollAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    return false;

               if (payroll.PyrStatus == "Finalisée")
                    throw new InvalidOperationException("Cette paie est déjà finalisée.");

               payroll.PyrStatus = "Finalisée";
               payroll.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UnpostPayrollAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    return false;

               if (payroll.PyrStatus == "En cours")
                    throw new InvalidOperationException("Cette paie est déjà en cours.");

               payroll.PyrStatus = "En cours";
               payroll.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> RegeneratePayrollAsync(string payrollCode)
          {
               // The existing lines are dropped and rebuilt in one transaction: a
               // failure half-way would otherwise leave the payroll with no employee
               // at all. Run it through the execution strategy, since the context
               // enables retry on failure.
               var strategy = _context.Database.CreateExecutionStrategy();

               await strategy.ExecuteAsync(async () =>
               {
                    await using var transaction = await _context.Database.BeginTransactionAsync();

                    var employeePayrolls = await _context.EmployeePayrolls
                        .Where(ep => ep.PyCode == payrollCode)
                        .ToListAsync();

                    if (employeePayrolls.Any())
                    {
                         _context.EmployeePayrolls.RemoveRange(employeePayrolls);
                         await _context.SaveChangesAsync();
                    }

                    await GenerateEmployeePayrollsAsync(payrollCode);

                    await transaction.CommitAsync();
               });

               return true;
          }

          public async Task<PayrollSummaryDto> GetPayrollSummaryAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .Include(p => p.EmployeePayrolls)
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    throw new KeyNotFoundException("Paie non trouvée.");

               return new PayrollSummaryDto
               {
                    PayrollCode = payroll.PyrCode,
                    PayrollName = payroll.PyrName,
                    PeriodStart = payroll.PyrStartdate,
                    PeriodEnd = payroll.PyrEnddate,
                    TotalEmployees = payroll.EmployeePayrolls.Count,
                    TotalGrossSalary = payroll.PyrTgsalary,
                    TotalBenefits = payroll.OtherTearnings,
                    TotalOvertime = 0,
                    TotalDeductions = payroll.PyrTwidthdraw,
                    TotalLoans = 0,
                    TotalSanctions = 0,
                    TotalNetSalary = payroll.PyrTsnalary,
                    Status = payroll.PyrStatus
               };
          }

          public async Task<bool> UpdateEmployeePayrollAsync(string payrollCode, string empCode, UpdateEmployeePayrollDto employeePayrollDto)
          {
               var employeePayroll = await _context.EmployeePayrolls
                   .FirstOrDefaultAsync(ep => ep.PyCode == payrollCode && ep.EmpCode == empCode);

               if (employeePayroll == null)
                    return false;

               employeePayroll.EmpyrBacklog = employeePayrollDto.EmpyrBacklog;
               employeePayroll.UpdatedAt = DateTime.UtcNow;

               if (employeePayrollDto.LoanAdjustments != null)
               {
                    foreach (var adjustment in employeePayrollDto.LoanAdjustments)
                    {
                         var loan = await _context.EmployeeLoans
                             .FirstOrDefaultAsync(l => l.EmpLnCode == int.Parse(adjustment.Key) && l.EmpCode == empCode);

                         if (loan != null && loan.EmpLnStatus == "Actif")
                         {
                              loan.EmpLnTlevy = adjustment.Value;
                              loan.UpdatedAt = DateTime.UtcNow;
                         }
                    }
               }

               employeePayroll.EmpyrNsalary = employeePayroll.EmpyrGsalary + employeePayroll.EmpyrOthearnings + employeePayroll.EmpyrBacklog - employeePayroll.EmpyrAllwithdraws;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ValidatePayrollAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .Include(p => p.EmployeePayrolls)
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    return false;

               var activeEmployees = await _context.EmployeePis
                   .CountAsync(e => e.EmpStatus == "Actif");

               if (payroll.EmployeePayrolls.Count != activeEmployees)
                    return false;

               var totalGross = payroll.EmployeePayrolls.Sum(ep => ep.EmpyrGsalary);
               var totalNet = payroll.EmployeePayrolls.Sum(ep => ep.EmpyrNsalary);

               if (Math.Abs(totalGross - payroll.PyrTgsalary) > 0.01m ||
                   Math.Abs(totalNet - payroll.PyrTsnalary) > 0.01m)
                    return false;

               return true;
          }

          public async Task<PayrollTotalsDto> GetPayrollTotalsAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .Include(p => p.EmployeePayrolls)
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    throw new KeyNotFoundException("Paie non trouvée.");

               return new PayrollTotalsDto
               {
                    TotalGrossSalary = payroll.PyrTgsalary,
                    TotalBenefits = payroll.OtherTearnings,
                    TotalOvertime = 0,
                    TotalDeductions = payroll.PyrTwidthdraw,
                    TotalLoans = 0,
                    TotalSanctions = 0,
                    TotalNetSalary = payroll.PyrTsnalary,
                    BenefitBreakdown = new Dictionary<string, decimal>(),
                    DeductionBreakdown = new Dictionary<string, decimal>(),
                    LoanBreakdown = new Dictionary<string, decimal>(),
                    OvertimeBreakdown = new Dictionary<string, decimal>()
               };
          }

          // ✅ MÉTHODE CORRIGÉE : Implémentation de l'interface
          async Task<decimal> IPayrollService.CalculateEmployeePayrollAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var result = await CalculateEmployeePayrollAsync(empCode, startDate, endDate);
               return result.NetSalary;
          }

          protected override async Task BeforeCreateAsync(Payroll entity, CreatePayrollDto createDto)
          {
               var exists = await IsDuplicateAsync(p => p.PyrCode == createDto.PyrCode);
               if (exists)
                    throw new InvalidOperationException("Une paie avec ce code existe déjà.");
          }

          // ✅ CLASSE DE RÉSULTAT POUR LE CALCUL DE PAIE
          public class SalaryCalculationResult
          {
               public decimal GrossSalary { get; set; }
               public decimal OtherEarnings { get; set; }
               public decimal TotalDeductions { get; set; }
               public decimal NetSalary { get; set; }
          }
     }
}