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
                       .ThenInclude(ep => ep.Lines)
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

          public async Task<string> GeneratePayrollAsync(CreatePayrollDto payrollDto)
          {
               // Le salaire des employés payés à l'heure/jour est calculé à partir des
               // pointages (Worktimes) déjà enregistrés pour la période : une période
               // future ne peut avoir aucun pointage, ce qui donnerait un salaire brut
               // de 0 pour ces employés. La période doit donc être écoulée.
               if (payrollDto.PyrStartdate.Date > DateTime.UtcNow.Date || payrollDto.PyrEnddate.Date > DateTime.UtcNow.Date)
                    throw new InvalidOperationException("La période de paie ne peut pas être dans le futur.");

               if (payrollDto.PyrStartdate.Date > payrollDto.PyrEnddate.Date)
                    throw new InvalidOperationException("La date de début doit précéder la date de fin.");

               // Une période n'est payée qu'une fois, même quand sa paie est finalisée.
               // La quinzaine et le mois paient des employés différents : elles peuvent
               // se chevaucher.
               var frequency = PayFrequency.Normalize(payrollDto.PyrFrequency);
               if (await _dbSet.AnyAsync(p => p.PyrFrequency == frequency &&
                        (p.BranchId == null || payrollDto.BranchId == null || p.BranchId == payrollDto.BranchId) &&
                        p.PyrStartdate <= payrollDto.PyrEnddate && p.PyrEnddate >= payrollDto.PyrStartdate))
                    throw new InvalidOperationException("Une paie existe déjà pour cette période.");

               payrollDto.PyrCode = await NextCodeAsync();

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

               return payroll.PyrCode;
          }

          /// <summary>aaaa.mm.ii, où ii repart à 01 chaque année.</summary>
          private async Task<string> NextCodeAsync()
          {
               var today = DateTime.Now;
               var codes = await _dbSet.IgnoreQueryFilters()
                   .Where(p => p.PyrCode.StartsWith(today.Year + "."))
                   .Select(p => p.PyrCode).ToListAsync();
               var last = codes.Select(c => int.TryParse(c.Split('.').Last(), out var n) ? n : 0).DefaultIfEmpty(0).Max();
               if (last >= 99)
                    throw new InvalidOperationException("La numérotation des paies de l'année est épuisée (99).");
               return $"{today:yyyy.MM}.{last + 1:D2}";
          }

          private async Task GenerateEmployeePayrollsAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
                    throw new KeyNotFoundException("Paie non trouvée.");

               var employees = await _context.EmployeePis
                   .Include(e => e.Salaries)
                   .Where(e => payroll.BranchId == null || e.BranchId == payroll.BranchId)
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

               foreach (var employee in employees)
               {
                    var pay = await CalculateEmployeePayrollAsync(employee.EmpCode, payroll.PyrStartdate, payroll.PyrEnddate);
                    var slip = new EmployeePayroll
                    {
                         PyCode = payrollCode,
                         EmpCode = employee.EmpCode,
                         EmpyrName = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                         EmpId = employee.EmpId,
                         EmpyrGsalary = pay.GrossSalary,
                         Lines = pay.Lines
                    };
                    Recompute(slip);
                    _context.EmployeePayrolls.Add(slip);
               }

               await _context.SaveChangesAsync();
               await RefreshTotalsAsync(payroll);
          }

          /// <summary>Totaux d'une fiche à partir de ses lignes : une seule formule pour tout le module.</summary>
          private static void Recompute(EmployeePayroll slip)
          {
               decimal Sum(string kind) => slip.Lines.Where(l => l.Kind == kind).Sum(l => l.Amount);

               slip.EmpyrTovertime = Sum(EmployeePayrollLine.Overtime);
               slip.EmpyrTbenefit = Sum(EmployeePayrollLine.Benefit);
               slip.EmpyrTdeductible = Sum(EmployeePayrollLine.Deductible);
               slip.EmpyrTsloan = Sum(EmployeePayrollLine.Loan);
               slip.EmpyrTsanc = Sum(EmployeePayrollLine.Sanction);
               slip.EmpyrOthearnings = slip.EmpyrTovertime + slip.EmpyrTbenefit;
               slip.EmpyrAllwithdraws = slip.EmpyrTdeductible + slip.EmpyrTsloan + slip.EmpyrTsanc;
               slip.EmpyrNsalary = slip.EmpyrGsalary + slip.EmpyrOthearnings + slip.EmpyrBacklog - slip.EmpyrAllwithdraws;
          }

          private async Task RefreshTotalsAsync(Payroll payroll)
          {
               var slips = await _context.EmployeePayrolls.Where(e => e.PyCode == payroll.PyrCode).ToListAsync();
               payroll.PyrTgsalary = slips.Sum(e => e.EmpyrGsalary);
               payroll.OtherTearnings = slips.Sum(e => e.EmpyrOthearnings);
               payroll.PyrTwidthdraw = slips.Sum(e => e.EmpyrAllwithdraws);
               payroll.PyrTsnalary = slips.Sum(e => e.EmpyrNsalary);
               await _context.SaveChangesAsync();
          }

          // ✅ CORRIGÉ : La méthode retourne maintenant SalaryCalculationResult
          public async Task<SalaryCalculationResult> CalculateEmployeePayrollAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var employee = await _context.EmployeePis
                   .AsSplitQuery()
                   .Include(e => e.Salaries)
                   .Include(e => e.Worktimes).ThenInclude(w => w.Overtimes)
                   .Include(e => e.Benefits).ThenInclude(b => b.Benefit)
                   .Include(e => e.Deductibles).ThenInclude(d => d.Deductible)
                   .Include(e => e.Loans).ThenInclude(l => l.SalaryLoan)
                   .Include(e => e.Loans).ThenInclude(l => l.LoanBalances)
                   .Include(e => e.Sanctions).ThenInclude(x => x.Sanction)
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Calculer le salaire brut
               var currentSalary = employee.Salaries
                   .Where(s => s.EmpSalSdate.Date <= endDate.Date)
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

               // Une semaine à cheval sur deux périodes appartient à celle où elle se
               // termine : elle est ainsi payée une fois, et une seule.
               var weeks = employee.Worktimes
                   .Where(w => w.EktPeriodEnd.Date >= startDate.Date && w.EktPeriodEnd.Date <= endDate.Date)
                   .ToList();

               if (currentSalary.EmpSalType == "Heure")
                    grossSalary = weeks.Sum(w => w.EktRegtime) * currentSalary.EmpSalAmount;
               else if (currentSalary.EmpSalType == "Jour")
                    grossSalary = weeks.Sum(w => w.EktWorkdays) * currentSalary.EmpSalAmount;

               grossSalary = Math.Round(grossSalary, 2);
               var lines = new List<EmployeePayrollLine>();
               void Add(string kind, string reference, string label, decimal amount, decimal? quantity = null)
               {
                    amount = Math.Round(amount, 2);
                    if (amount != 0)
                         lines.Add(new EmployeePayrollLine { Kind = kind, Reference = reference, Label = label, Amount = amount, Quantity = quantity });
               }

               // Heures supplémentaires : heures x taux horaire x ratio du type.
               var hourlyRate = currentSalary.EmpSalType switch
               {
                    "Heure" => currentSalary.EmpSalAmount,
                    "Jour" => currentSalary.EmpSalAmount / HoursPerDay,
                    _ => currentSalary.EmpSalAmount / (HoursPerDay * DaysPerMonth)
               };
               var overtimeTypes = await _context.Overtimes.ToListAsync();
               foreach (var group in weeks.SelectMany(w => w.Overtimes).GroupBy(o => o.OtAbrev))
               {
                    var type = overtimeTypes.FirstOrDefault(t => t.OtAbrev == group.Key);
                    var hours = group.Sum(o => o.Hours);
                    Add(EmployeePayrollLine.Overtime, group.Key, type?.OtDesc ?? group.Key,
                        hours * hourlyRate * (type?.OtRate ?? 1), hours);
               }

               // Bénéfices appliqués aux paies régulières, dès leur date d'octroi.
               foreach (var b in employee.Benefits.Where(b => b.EmpBnfPay && b.EmpBnfDate.Date <= endDate.Date))
                    Add(EmployeePayrollLine.Benefit, b.BenefitCode.ToString(), b.Benefit?.BenefitName ?? "", b.EmpBnfVal);

               // Déductibles : le barème vaut pour tous les employés de la branche. Une
               // ligne propre à l'employé fixe sa date d'effet, ou l'en exempte quand
               // elle est inactive.
               var taxable = grossSalary + lines.Sum(l => l.Amount);
               var own = employee.Deductibles.ToDictionary(d => d.DeductCode);
               var scales = await _context.Deductibles
                   .Include(d => d.Formulas)
                   .Where(d => d.BranchId == null || d.BranchId == employee.BranchId)
                   .ToListAsync();

               foreach (var scale in scales.Where(d => DeductionScale.BorneByEmployee(d.DeductBearer)))
               {
                    own.TryGetValue(scale.DeductCode, out var mine);
                    if (mine != null && (mine.EmpDctStatus != "Actif" || mine.EmpDctEdate.Date > endDate.Date))
                         continue;

                    var amount = scale.Formulas.Count > 0
                         ? DeductionScale.AmountFor(scale, taxable)
                         : mine?.EmpDctAmnt ?? 0;
                    Add(EmployeePayrollLine.Deductible, scale.DeductAbrev, scale.DeductName, amount);
               }

               // Prêts : prélevés à chaque paie tant qu'ils sont actifs, sans dépasser
               // ce qui reste dû.
               foreach (var loan in employee.Loans.Where(l => l.EmpLnStatus == "Actif" && l.EmpLnDate.Date <= endDate.Date))
                    Add(EmployeePayrollLine.Loan, loan.EmpLnCode.ToString(), loan.SalaryLoan?.SlName ?? "Prêt",
                        Math.Min(loan.EmpLnTlevy, RemainingOn(loan)));

               // Sanctions de la période, regroupées par type.
               foreach (var g in employee.Sanctions
                            .Where(x => x.EmpSancDate.Date >= startDate.Date && x.EmpSancDate.Date <= endDate.Date)
                            .GroupBy(x => x.SancCode))
                    Add(EmployeePayrollLine.Sanction, g.Key, g.First().Sanction?.SancName ?? g.Key, g.Sum(x => x.EmpSancValue));

               return new SalaryCalculationResult { GrossSalary = grossSalary, Lines = lines };
          }

          // Le cadre ne dit pas comment tirer un taux horaire d'un salaire fixe :
          // journée de 8 h et 26 jours ouvrés par mois.
          private const decimal HoursPerDay = 8;
          private const decimal DaysPerMonth = 26;

          private static decimal RemainingOn(EmployeeLoan loan) =>
               Math.Max(0, loan.EmpLnDebt - loan.LoanBalances.Sum(b => b.AccrPmnt));

          private async Task<Payroll> RequireOpenAsync(string payrollCode)
          {
               var payroll = await _dbSet.FirstOrDefaultAsync(p => p.PyrCode == payrollCode)
                   ?? throw new KeyNotFoundException("Paie non trouvée.");
               if (payroll.PyrStatus != "En cours")
                    throw new InvalidOperationException("Cette paie est finalisée : réactivez-la avant de la modifier.");
               return payroll;
          }

          /// <summary>
          /// Poster une paie la fige et inscrit les remboursements de prêts. Un prêt
          /// entièrement remboursé se ferme.
          /// </summary>
          public async Task<bool> PostPayrollAsync(string payrollCode)
          {
               var payroll = await RequireOpenAsync(payrollCode);

               var levies = await _context.EmployeePayrollLines
                   .Where(l => l.PyCode == payrollCode && l.Kind == EmployeePayrollLine.Loan && l.Amount > 0)
                   .ToListAsync();
               var ids = levies.Select(l => int.Parse(l.Reference)).ToList();
               var loans = await _context.EmployeeLoans.Include(l => l.LoanBalances)
                   .Where(l => ids.Contains(l.EmpLnCode)).ToListAsync();

               foreach (var levy in levies)
               {
                    var loan = loans.First(l => l.EmpLnCode == int.Parse(levy.Reference));
                    var before = RemainingOn(loan);
                    if (levy.Amount > before)
                         throw new InvalidOperationException(
                             $"Le prélèvement du prêt de {loan.EmpCode} dépasse son solde ({before:0.00}). Régénérez la paie.");

                    loan.LoanBalances.Add(new EmployeeLoanBalance
                    {
                         EmpLnCode = loan.EmpLnCode, EmpCode = loan.EmpCode, PyCode = payrollCode,
                         AccrPmnt = levy.Amount, PrvBal = before, ActualBal = before - levy.Amount
                    });
                    if (before - levy.Amount <= 0) loan.EmpLnStatus = "Fermé";
               }

               payroll.PyrStatus = "Finalisée";
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<bool> UnpostPayrollAsync(string payrollCode)
          {
               var payroll = await _dbSet.FirstOrDefaultAsync(p => p.PyrCode == payrollCode);
               if (payroll == null) return false;
               if (payroll.PyrStatus == "En cours")
                    throw new InvalidOperationException("Cette paie est déjà en cours.");

               // Seule la dernière se réactive : les suivantes reposent sur ses soldes de prêts.
               if (await _dbSet.AnyAsync(p => p.PyrDate > payroll.PyrDate && p.BranchId == payroll.BranchId))
                    throw new InvalidOperationException("Seule la dernière paie peut être réactivée.");

               var payments = await _context.EmployeeLoanBalances.Include(b => b.EmployeeLoan)
                   .Where(b => b.PyCode == payrollCode).ToListAsync();
               foreach (var payment in payments)
                    if (payment.EmployeeLoan.EmpLnStatus == "Fermé") payment.EmployeeLoan.EmpLnStatus = "Actif";
               _context.EmployeeLoanBalances.RemoveRange(payments);

               payroll.PyrStatus = "En cours";
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<bool> RegeneratePayrollAsync(string payrollCode)
          {
               await RequireOpenAsync(payrollCode);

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
               var payroll = await _dbSet.Include(p => p.EmployeePayrolls)
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode)
                   ?? throw new KeyNotFoundException("Paie non trouvée.");
               var slips = payroll.EmployeePayrolls;

               return new PayrollSummaryDto
               {
                    PayrollCode = payroll.PyrCode,
                    PayrollName = payroll.PyrName,
                    PeriodStart = payroll.PyrStartdate,
                    PeriodEnd = payroll.PyrEnddate,
                    TotalEmployees = slips.Count,
                    TotalGrossSalary = payroll.PyrTgsalary,
                    TotalBenefits = slips.Sum(e => e.EmpyrTbenefit),
                    TotalOvertime = slips.Sum(e => e.EmpyrTovertime),
                    TotalDeductions = slips.Sum(e => e.EmpyrTdeductible),
                    TotalLoans = slips.Sum(e => e.EmpyrTsloan),
                    TotalSanctions = slips.Sum(e => e.EmpyrTsanc),
                    TotalNetSalary = payroll.PyrTsnalary,
                    Status = payroll.PyrStatus
               };
          }

          /// <summary>
          /// Seuls les arriérés et les remboursements de prêts se modifient sur une
          /// fiche. Le montant vaut pour cette paie ; la suivante repart du
          /// prélèvement prévu.
          /// </summary>
          public async Task<bool> UpdateEmployeePayrollAsync(string payrollCode, string empCode, UpdateEmployeePayrollDto dto)
          {
               var payroll = await RequireOpenAsync(payrollCode);
               var slip = await _context.EmployeePayrolls.Include(e => e.Lines)
                   .FirstOrDefaultAsync(e => e.PyCode == payrollCode && e.EmpCode == empCode);
               if (slip == null) return false;

               slip.EmpyrBacklog = dto.EmpyrBacklog;

               foreach (var (key, amount) in dto.LoanAdjustments ?? new Dictionary<string, decimal>())
               {
                    var loan = int.TryParse(key, out var id)
                         ? await _context.EmployeeLoans.Include(l => l.LoanBalances).Include(l => l.SalaryLoan)
                              .FirstOrDefaultAsync(l => l.EmpLnCode == id && l.EmpCode == empCode)
                         : null;
                    if (loan == null || loan.EmpLnStatus != "Actif")
                         throw new InvalidOperationException("Ce prêt n'est pas actif pour cet employé.");
                    if (amount < 0 || amount > RemainingOn(loan))
                         throw new InvalidOperationException($"Le prélèvement doit être compris entre 0 et {RemainingOn(loan):0.00}.");

                    var line = slip.Lines.FirstOrDefault(l => l.Kind == EmployeePayrollLine.Loan && l.Reference == key);
                    if (line == null)
                         slip.Lines.Add(line = new EmployeePayrollLine
                         {
                              PyCode = payrollCode, EmpCode = empCode, Kind = EmployeePayrollLine.Loan,
                              Reference = key, Label = loan.SalaryLoan?.SlName ?? "Prêt"
                         });
                    line.Amount = amount;
               }

               Recompute(slip);
               await _context.SaveChangesAsync();
               await RefreshTotalsAsync(payroll);
               return true;
          }

          // Le statut ne se change que par Poste / Réactive, qui tiennent les prêts à jour.
          public override async Task<PayrollResponseDto> UpdateAsync(object id, UpdatePayrollDto dto)
          {
               var payroll = await RequireOpenAsync((string)id);
               if (!string.IsNullOrWhiteSpace(dto.PyrName)) payroll.PyrName = dto.PyrName;
               await _context.SaveChangesAsync();
               return await GetPayrollByCodeAsync(payroll.PyrCode);
          }

          protected override Task BeforeDeleteAsync(Payroll entity)
          {
               if (entity.PyrStatus != "En cours")
                    throw new InvalidOperationException("Une paie finalisée ne peut pas être effacée.");
               return Task.CompletedTask;
          }

          protected override IQueryable<Payroll> ApplyFilter(IQueryable<Payroll> query, string filter) =>
               query.Where(p => p.PyrStatus == filter);

          protected override IQueryable<Payroll> ApplySearch(IQueryable<Payroll> query, string search) =>
               query.Where(p => p.PyrName.Contains(search) || p.PyrCode.Contains(search));

          public async Task<bool> ValidatePayrollAsync(string payrollCode)
          {
               var payroll = await _dbSet
                   .Include(p => p.EmployeePayrolls)
                   .FirstOrDefaultAsync(p => p.PyrCode == payrollCode);

               if (payroll == null)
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
               var summary = await GetPayrollSummaryAsync(payrollCode);
               var lines = await _context.EmployeePayrollLines
                   .Where(l => l.PyCode == payrollCode)
                   .GroupBy(l => new { l.Kind, l.Label })
                   .Select(g => new { g.Key.Kind, g.Key.Label, Total = g.Sum(l => l.Amount) })
                   .ToListAsync();
               Dictionary<string, decimal> Of(string kind) =>
                    lines.Where(l => l.Kind == kind).ToDictionary(l => l.Label, l => l.Total);

               return new PayrollTotalsDto
               {
                    TotalGrossSalary = summary.TotalGrossSalary,
                    TotalBenefits = summary.TotalBenefits,
                    TotalOvertime = summary.TotalOvertime,
                    TotalDeductions = summary.TotalDeductions,
                    TotalLoans = summary.TotalLoans,
                    TotalSanctions = summary.TotalSanctions,
                    TotalNetSalary = summary.TotalNetSalary,
                    OvertimeBreakdown = Of(EmployeePayrollLine.Overtime),
                    BenefitBreakdown = Of(EmployeePayrollLine.Benefit),
                    DeductionBreakdown = Of(EmployeePayrollLine.Deductible),
                    LoanBreakdown = Of(EmployeePayrollLine.Loan),
                    SanctionBreakdown = Of(EmployeePayrollLine.Sanction)
               };
          }

          // ✅ MÉTHODE CORRIGÉE : Implémentation de l'interface
          async Task<decimal> IPayrollService.CalculateEmployeePayrollAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var result = await CalculateEmployeePayrollAsync(empCode, startDate, endDate);
               return result.NetSalary;
          }

          // ✅ CLASSE DE RÉSULTAT POUR LE CALCUL DE PAIE
          public class SalaryCalculationResult
          {
               public decimal GrossSalary { get; set; }
               public List<EmployeePayrollLine> Lines { get; set; } = new();
               public decimal NetSalary => GrossSalary
                   + Lines.Where(l => l.Kind is EmployeePayrollLine.Overtime or EmployeePayrollLine.Benefit).Sum(l => l.Amount)
                   - Lines.Where(l => l.Kind is not (EmployeePayrollLine.Overtime or EmployeePayrollLine.Benefit)).Sum(l => l.Amount);
          }
     }
}