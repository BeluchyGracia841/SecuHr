using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Core.Compensation;
using System;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class EmployeeSalaryService : BaseService<EmployeeSalary, CreateEmployeeSalaryDto, UpdateEmployeeSalaryDto, EmployeeSalaryResponseDto>, IEmployeeSalaryService
     {
          public EmployeeSalaryService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          /// <summary>Liste de tous les employés, avec recherche par nom ou code.</summary>
          public override Task<PagedResultDto<EmployeeSalaryResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(x => x.Employee).AsQueryable();
               if (!string.IsNullOrWhiteSpace(search))
                    query = query.Where(x => x.EmpCode.Contains(search) ||
                         (x.Employee.EmpFirstname + " " + x.Employee.EmpLastname + " " + x.Employee.EmpFirstname).Contains(search));
               if (!string.IsNullOrWhiteSpace(filter))
                    query = query.Where(x => x.EmpSalType == filter);
               return PageAsync(query.OrderByDescending(x => x.EmpSalSdate).ThenBy(x => x.EmpCode), page, pageSize);
          }

          public async Task<EmployeeSalaryResponseDto> GetCurrentSalaryForEmployeeAsync(string empCode)
          {
               var salary = await _dbSet
                   .Where(s => s.EmpCode == empCode)
                   .OrderByDescending(s => s.EmpSalSdate)
                   .FirstOrDefaultAsync();

               if (salary == null)
                    throw new KeyNotFoundException($"Aucun salaire trouvé pour l'employé {empCode}.");

               return _mapper.Map<EmployeeSalaryResponseDto>(salary);
          }

          public async Task<PagedResultDto<EmployeeSalaryResponseDto>> GetSalaryHistoryForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(s => s.EmpCode == empCode)
                   .OrderByDescending(s => s.EmpSalSdate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeSalaryResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeSalaryResponseDto>>(items)
               };
          }

          public async Task<decimal> CalculateHourlySalaryAsync(string empCode)
          {
               var salary = await GetCurrentSalaryForEmployeeAsync(empCode);
               if (salary.EmpSalType != "Heure")
                    throw new InvalidOperationException("Le salaire n'est pas de type horaire.");

               return salary.EmpSalAmount;
          }

          public async Task<decimal> CalculateDailySalaryAsync(string empCode)
          {
               var salary = await GetCurrentSalaryForEmployeeAsync(empCode);
               if (salary.EmpSalType != "Jour")
                    throw new InvalidOperationException("Le salaire n'est pas de type journalier.");

               return salary.EmpSalAmount;
          }

          public async Task<decimal> CalculateMonthlySalaryAsync(string empCode)
          {
               var salary = await GetCurrentSalaryForEmployeeAsync(empCode);
               if (salary.EmpSalType != "Mois")
                    throw new InvalidOperationException("Le salaire n'est pas de type mensuel.");

               return salary.EmpSalAmount;
          }

          public async Task<bool> UpdateSalaryForEmployeeAsync(string empCode, CreateEmployeeSalaryDto salaryDto)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               // Créer un nouveau salaire
               var salary = new EmployeeSalary
               {
                    EmpCode = empCode,
                    EmpSalSdate = salaryDto.EmpSalSdate,
                    EmpSalType = salaryDto.EmpSalType,
                    EmpSalAmount = salaryDto.EmpSalAmount,
                    EmpSalFrequency = PayFrequency.Normalize(salaryDto.EmpSalFrequency),
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _dbSet.AddAsync(salary);
               await _context.SaveChangesAsync();

               return true;
          }

          // EmpSalSdate/EmpSalAmount sont ignorés par AutoMapper dans UpdateEmployeeSalaryDto
          // -> EmployeeSalary (voir MappingProfile) car la conversion Nullable<T> -> T empêche
          // la condition ForAllMembers de détecter correctement une valeur omise. On les
          // applique donc ici manuellement, à partir du DTO original (non muté).
          protected override Task BeforeUpdateAsync(EmployeeSalary entity, UpdateEmployeeSalaryDto updateDto)
          {
               if (updateDto.EmpSalSdate.HasValue)
                    entity.EmpSalSdate = updateDto.EmpSalSdate.Value;

               if (updateDto.EmpSalAmount.HasValue)
                    entity.EmpSalAmount = updateDto.EmpSalAmount.Value;

               if (!string.IsNullOrWhiteSpace(updateDto.EmpSalFrequency))
                    entity.EmpSalFrequency = PayFrequency.Normalize(updateDto.EmpSalFrequency);

               return Task.CompletedTask;
          }

          public async Task<decimal> GetTotalPayrollForPeriodAsync(DateTime startDate, DateTime endDate)
          {
               // Récupérer tous les salaires actifs pour la période
               var salaries = await _dbSet
                   .Where(s => s.EmpSalSdate <= endDate)
                   .ToListAsync();

               var total = 0m;

               foreach (var salary in salaries)
               {
                    var employee = await _context.EmployeePis
                        .FirstOrDefaultAsync(e => e.EmpCode == salary.EmpCode && e.EmpStatus == "Actif");

                    if (employee == null)
                         continue;

                    // Calculer selon le type
                    if (salary.EmpSalType == "Mois")
                    {
                         total += salary.EmpSalAmount;
                    }
                    else if (salary.EmpSalType == "Jour")
                    {
                         // Compter les jours travaillés dans la période
                         var daysWorked = await _context.EmployeeSchedules
                             .CountAsync(es => es.EmpCode == salary.EmpCode &&
                                              es.SchedDate >= startDate &&
                                              es.SchedDate <= endDate);

                         total += salary.EmpSalAmount * daysWorked;
                    }
                    else if (salary.EmpSalType == "Heure")
                    {
                         // Compter les heures travaillées dans la période
                         var hoursWorked = await _context.EmployeeWorktimes
                             .Where(w => w.EmpCode == salary.EmpCode &&
                                        w.EktPeriodStart >= startDate &&
                                        w.EktPeriodEnd <= endDate)
                             .SumAsync(w => w.EktRegtime);

                         total += salary.EmpSalAmount * hoursWorked;
                    }
               }

               return total;
          }
     }
}