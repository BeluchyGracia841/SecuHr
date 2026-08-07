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
                   .OrderByDescending(w => w.EktPeriodStart);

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
                   .OrderByDescending(w => w.EktPeriodStart);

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

          public async Task<bool> GenerateWorktimeForPeriodAsync(DateTime startDate, DateTime endDate)
          {
               // Récupérer tous les employés actifs
               var employees = await _context.EmployeePis
                   .Where(e => e.EmpStatus == "Actif")
                   .ToListAsync();

               foreach (var employee in employees)
               {
                    await GenerateWorktimeForEmployeeAsync(employee.EmpCode, startDate, endDate);
               }

               return true;
          }

          public async Task<bool> GenerateWorktimeForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    return false;

               // Récupérer les horaires de l'employé pour la période
               var schedules = await _context.EmployeeSchedules
                   .Where(es => es.EmpCode == empCode &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .ToListAsync();

               if (!schedules.Any())
                    return false;

               // Grouper par semaine
               var weeks = schedules.GroupBy(s =>
                   new DateTime(s.SchedDate.Year, s.SchedDate.Month,
                       s.SchedDate.Day - (int)s.SchedDate.DayOfWeek + (int)DayOfWeek.Monday));

               foreach (var week in weeks)
               {
                    var weekStart = week.Key;
                    var weekEnd = weekStart.AddDays(6);

                    // Calculer les heures régulières
                    var totalHours = 0m;
                    var workdays = 0;

                    foreach (var schedule in week)
                    {
                         var hours = (decimal)(schedule.EndTime - schedule.StartTime).TotalHours;
                         if (hours > 0)
                         {
                              totalHours += hours;
                              workdays++;
                         }
                    }

                    // Récupérer les types d'heures supplémentaires
                    var overtimeTypes = await _context.Overtimes.ToListAsync();

                    // Créer l'enregistrement de temps de travail
                    var worktime = new EmployeeWorktime
                    {
                         EmpCode = empCode,
                         EmpSchedCode = week.First().EmpSchedCode,
                         EmpFullname = $"{employee.EmpLastname}, {employee.EmpFirstname}",
                         EmpId = employee.EmpId,
                         EmpStation = "", // À renseigner via l'affectation
                         EktPeriodStart = weekStart,
                         EktPeriodEnd = weekEnd,
                         EktWorkdays = workdays,
                         WortimeName = $"{weekStart:dd MMM yyyy} - {weekEnd:dd MMM yyyy}",
                         EktRegtime = totalHours,
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };

                    // Ajouter les heures supplémentaires si configurées
                    foreach (var overtime in overtimeTypes)
                    {
                         // Calculer les heures supplémentaires
                         var overtimeHours = await CalculateOvertimeForPeriodAsync(empCode, weekStart, weekEnd, overtime.OtAbrev);

                         // Ajouter un champ dynamique pour chaque type d'heure sup
                         // Note: Dans une implémentation réelle, vous utiliseriez une propriété de navigation ou un champ JSON
                         // Pour cet exemple, nous supposons que le modèle a des propriétés dynamiques
                    }

                    await _context.EmployeeWorktimes.AddAsync(worktime);
               }

               await _context.SaveChangesAsync();

               return true;
          }

          private async Task<decimal> CalculateOvertimeForPeriodAsync(string empCode, DateTime startDate, DateTime endDate, string otAbrev)
          {
               var overtime = await _context.Overtimes
                   .FirstOrDefaultAsync(o => o.OtAbrev == otAbrev);

               if (overtime == null)
                    return 0;

               // Récupérer les horaires pour la période
               var schedules = await _context.EmployeeSchedules
                   .Where(es => es.EmpCode == empCode &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .ToListAsync();

               var totalHours = schedules.Sum(s => (decimal)(s.EndTime - s.StartTime).TotalHours);

               if (overtime.OtFreq == "chaque jour")
               {
                    // Calculer par jour
                    var dailyOvertime = 0m;
                    foreach (var schedule in schedules)
                    {
                         var hours = (decimal)(schedule.EndTime - schedule.StartTime).TotalHours;
                         dailyOvertime += Math.Max(0, hours - overtime.OtAppTime);
                    }
                    return dailyOvertime;
               }
               else // chaque semaine
               {
                    // Calculer par semaine
                    var weeklyOvertime = Math.Max(0, totalHours - (overtime.OtAppTime * 7));
                    return weeklyOvertime;
               }
          }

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
                    TotalOvertimeHours = 0, // À calculer depuis les propriétés dynamiques
                    TotalHours = worktimes.Sum(w => w.EktRegtime),
                    AverageHoursPerDay = worktimes.Any() ? worktimes.Average(w => w.EktRegtime) : 0
               };
          }

          public async Task<decimal> CalculateOvertimeHoursAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var overtimeTypes = await _context.Overtimes.ToListAsync();
               var totalOvertime = 0m;

               foreach (var overtime in overtimeTypes)
               {
                    var hours = await CalculateOvertimeForPeriodAsync(empCode, startDate, endDate, overtime.OtAbrev);
                    totalOvertime += hours;
               }

               return totalOvertime;
          }

          public async Task<bool> UpdateWorktimeAsync(int worktimeCode, UpdateEmployeeWorktimeDto worktimeDto)
          {
               var worktime = await _context.EmployeeWorktimes
                   .FindAsync(worktimeCode);

               if (worktime == null)
                    return false;

               worktime.EktRegtime = worktimeDto.EktRegtime;
               worktime.UpdatedAt = DateTime.UtcNow;

               _context.EmployeeWorktimes.Update(worktime);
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