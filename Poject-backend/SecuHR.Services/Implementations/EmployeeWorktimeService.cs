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
     public class EmployeeWorktimeService : IEmployeeWorktimeService
     {
          private readonly SecurHRDbContext _context;
          private readonly IMapper _mapper;

          public EmployeeWorktimeService(SecurHRDbContext context, IMapper mapper)
          {
               _context = context;
               _mapper = mapper;
          }

          public async Task<PagedResultDto<EmployeeWorktimeResponseDto>> GetWorktimesForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _context.EmployeeWorktimes
                   .Where(w => w.EmpCode == empCode &&
                              w.EktPeriodStart >= startDate &&
                              w.EktPeriodEnd <= endDate)
                   .Include(w => w.Overtimes)
                   .OrderByDescending(w => w.EktPeriodStart).ThenBy(w => w.EmpFullname);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeWorktimeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeWorktimeResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EmployeeWorktimeResponseDto>> GetWorktimesForPeriodAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _context.EmployeeWorktimes
                   .Where(w => w.EktPeriodStart >= startDate && w.EktPeriodEnd <= endDate)
                   .Include(w => w.Overtimes)
                   .OrderByDescending(w => w.EktPeriodStart).ThenBy(w => w.EmpFullname);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeWorktimeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeWorktimeResponseDto>>(items)
               };
          }

          /// <summary>
          /// « Générer Temps de Travail » : une ligne par employé et par semaine,
          /// régulières et supplémentaires. Une semaine déjà générée est figée tant
          /// que l'écran Activation ne l'a pas rouverte.
          /// </summary>
          public async Task<int> GenerateWorktimeForPeriodAsync(DateTime startDate, DateTime endDate, string? stationCode = null)
          {
               var from = WorktimeRules.WeekStart(startDate);
               var to = WorktimeRules.WeekStart(endDate).AddDays(6);

               var query = _context.EmployeePis.Where(e => e.EmpStatus == "Actif");
               if (!string.IsNullOrEmpty(stationCode))
                    query = query.Where(e => e.Assignments.Any(a => a.StationCode == stationCode && a.AssStatus == "Actif"));

               return await GenerateAsync(await query.ToListAsync(), from, to);
          }

          public async Task<bool> GenerateWorktimeForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var employees = await _context.EmployeePis
                   .Where(e => e.EmpCode == empCode && e.EmpStatus == "Actif").ToListAsync();
               return await GenerateAsync(employees, WorktimeRules.WeekStart(startDate),
                   WorktimeRules.WeekStart(endDate).AddDays(6)) > 0;
          }

          private async Task<int> GenerateAsync(List<EmployeePi> employees, DateTime from, DateTime to)
          {
               var codes = employees.Select(e => e.EmpCode).ToList();
               var schedules = await _context.EmployeeSchedules
                   .Where(s => codes.Contains(s.EmpCode) && s.SchedDate >= from && s.SchedDate < to.AddDays(1))
                   .ToListAsync();
               var existing = await _context.EmployeeWorktimes
                   .Where(w => codes.Contains(w.EmpCode) && w.EktPeriodStart >= from && w.EktPeriodStart <= to)
                   .ToListAsync();
               var stations = await _context.EmployeeAssignments
                   .Where(a => codes.Contains(a.EmpCode) && a.AssStatus == "Actif")
                   .OrderBy(a => a.AssDate)
                   .Select(a => new { a.EmpCode, a.Station.Sname }).ToListAsync();
               var types = await _context.Overtimes.ToListAsync();
               var french = new System.Globalization.CultureInfo("fr-FR");
               var created = 0;
               var locked = 0;

               foreach (var employee in employees)
               {
                    foreach (var week in schedules.Where(s => s.EmpCode == employee.EmpCode)
                                 .GroupBy(s => WorktimeRules.WeekStart(s.SchedDate)))
                    {
                         var previous = existing.Where(w => w.EmpCode == employee.EmpCode && w.EktPeriodStart.Date == week.Key).ToList();
                         if (previous.Any(w => !w.Reopened)) { locked++; continue; }
                         _context.EmployeeWorktimes.RemoveRange(previous);

                         var days = week.OrderBy(s => s.SchedDate).ToList();
                         var result = WorktimeRules.Compute(days,
                             types.Where(t => t.BranchId == null || t.BranchId == employee.BranchId));
                         var end = week.Key.AddDays(6);

                         _context.EmployeeWorktimes.Add(new EmployeeWorktime
                         {
                              EmpCode = employee.EmpCode,
                              EmpSchedCode = days[0].EmpSchedCode,
                              EmpFullname = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                              EmpId = employee.EmpId,
                              EmpStation = stations.LastOrDefault(s => s.EmpCode == employee.EmpCode)?.Sname ?? "",
                              EktPeriodStart = week.Key,
                              EktPeriodEnd = end,
                              EktWorkdays = result.Workdays,
                              WortimeName = $"{week.Key.ToString("d MMMM yyyy", french)} - {end.ToString("d MMMM yyyy", french)}",
                              EktRegtime = result.Regular,
                              Overtimes = result.Overtime
                                  .Select(o => new EmployeeWorktimeOvertime { OtAbrev = o.Key, Hours = o.Value }).ToList()
                         });
                         created++;
                    }
               }

               if (created == 0)
                    throw new InvalidOperationException(locked > 0
                        ? "Le temps de travail de cette semaine est déjà généré. Réactivez la présence pour le recalculer."
                        : "Aucun horaire n'est défini pour cette semaine.");

               await _context.SaveChangesAsync();
               return created;
          }

          /// <summary>Semaines prises en compte par la dernière paie, si elle est en cours.</summary>
          public async Task<List<WorktimeWeekDto>> GetReopenableWeeksAsync()
          {
               var last = await _context.Payrolls.OrderByDescending(p => p.PyrDate).FirstOrDefaultAsync();
               if (last == null || last.PyrStatus != "En cours") return new List<WorktimeWeekDto>();

               return await _context.EmployeeWorktimes
                   .Where(w => w.EktPeriodEnd >= last.PyrStartdate && w.EktPeriodEnd <= last.PyrEnddate)
                   .GroupBy(w => new { w.EktPeriodStart, w.EktPeriodEnd, w.WortimeName })
                   .Select(g => new WorktimeWeekDto
                   {
                        StartDate = g.Key.EktPeriodStart,
                        EndDate = g.Key.EktPeriodEnd,
                        Display = g.Key.WortimeName,
                        Reopened = g.All(w => w.Reopened)
                   })
                   .OrderByDescending(w => w.StartDate).ToListAsync();
          }

          public async Task<int> ReopenWeekAsync(DateTime weekStart)
          {
               var start = WorktimeRules.WeekStart(weekStart);
               if ((await GetReopenableWeeksAsync()).All(w => w.StartDate.Date != start))
                    throw new InvalidOperationException("Cette semaine n'appartient pas à la dernière paie en cours.");

               var rows = await _context.EmployeeWorktimes.Where(w => w.EktPeriodStart == start).ToListAsync();
               rows.ForEach(w => w.Reopened = true);
               await _context.SaveChangesAsync();
               return rows.Count;
          }

          private async Task<decimal> SumOvertimeAsync(string empCode, DateTime startDate, DateTime endDate) =>
               await _context.EmployeeWorktimeOvertimes
                   .Where(o => o.Worktime.EmpCode == empCode && o.Worktime.EktPeriodStart >= startDate && o.Worktime.EktPeriodEnd <= endDate)
                   .SumAsync(o => o.Hours);

          public async Task<EmployeeWorktimeSummaryDto> GetWorktimeSummaryForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var worktimes = await _context.EmployeeWorktimes
                   .Where(w => w.EmpCode == empCode &&
                              w.EktPeriodStart >= startDate &&
                              w.EktPeriodEnd <= endDate)
                   .ToListAsync();

               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               return new EmployeeWorktimeSummaryDto
               {
                    EmpCode = empCode,
                    EmployeeName = employee != null ? $"{employee.EmpFirstname} {employee.EmpLastname}" : "",
                    StartDate = startDate,
                    EndDate = endDate,
                    TotalWorkdays = worktimes.Sum(w => (int)w.EktWorkdays),
                    TotalRegularHours = worktimes.Sum(w => w.EktRegtime),
                    TotalOvertimeHours = await SumOvertimeAsync(empCode, startDate, endDate),
                    TotalHours = worktimes.Sum(w => w.EktRegtime) + await SumOvertimeAsync(empCode, startDate, endDate),
                    AverageHoursPerDay = worktimes.Sum(w => w.EktWorkdays) > 0 ? Math.Round(worktimes.Sum(w => w.EktRegtime) / worktimes.Sum(w => w.EktWorkdays), 2) : 0
               };
          }

          public Task<decimal> CalculateOvertimeHoursAsync(string empCode, DateTime startDate, DateTime endDate) =>
               SumOvertimeAsync(empCode, startDate, endDate);

          public async Task<bool> UpdateWorktimeAsync(int worktimeCode, UpdateEmployeeWorktimeDto worktimeDto)
          {
               var worktime = await _context.EmployeeWorktimes
                   .FindAsync(worktimeCode);

               if (worktime == null)
                    return false;

               worktime.EktRegtime = worktimeDto.EktRegtime;
               worktime.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ValidateWorktimeAsync(int worktimeCode)
          {
               var worktime = await _context.EmployeeWorktimes
                   .FindAsync(worktimeCode);

               if (worktime == null)
                    return false;

               // Vérifier que les heures sont valides (entre 0 et 24h par jour)
               var days = (worktime.EktPeriodEnd - worktime.EktPeriodStart).Days + 1;
               var maxHours = days * 24;

               if (worktime.EktRegtime > maxHours || worktime.EktRegtime < 0)
                    return false;

               return true;
          }

          public async Task<decimal> GetTotalWorktimeForPeriodAsync(DateTime startDate, DateTime endDate)
          {
               var total = await _context.EmployeeWorktimes
                   .Where(w => w.EktPeriodStart >= startDate && w.EktPeriodEnd <= endDate)
                   .SumAsync(w => w.EktRegtime);

               return total;
          }
     }
}