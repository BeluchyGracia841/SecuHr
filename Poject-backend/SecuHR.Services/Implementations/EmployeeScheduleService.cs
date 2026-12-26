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
     public class EmployeeScheduleService : IEmployeeScheduleService
     {
          private readonly SecurHRDbContext _context;
          private readonly IMapper _mapper;

          public EmployeeScheduleService(SecurHRDbContext context, IMapper mapper)
          {
               _context = context;
               _mapper = mapper;
          }

          public async Task<PagedResultDto<EmployeeScheduleResponseDto>> GetSchedulesForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               var query = _context.EmployeeSchedules
                   .Include(es => es.Schedule)
                   .Include(es => es.Employee)
                   .Where(es => es.EmpCode == empCode &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .OrderBy(es => es.SchedDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeScheduleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeScheduleResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EmployeeScheduleResponseDto>> GetSchedulesForStationAsync(string stationCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10)
          {
               // Trouver les employés assignés à ce poste
               var employeeCodes = await _context.EmployeeAssignments
                   .Where(a => a.StationCode == stationCode && a.AssStatus == "Actif")
                   .Select(a => a.EmpCode)
                   .ToListAsync();

               var query = _context.EmployeeSchedules
                   .Include(es => es.Schedule)
                   .Include(es => es.Employee)
                   .Where(es => employeeCodes.Contains(es.EmpCode) &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .OrderBy(es => es.SchedDate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeScheduleResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeScheduleResponseDto>>(items)
               };
          }

          public async Task<bool> AssignScheduleToEmployeeAsync(string empCode, string scheduleName, DateTime date)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               var schedule = await _context.Schedules
                   .FirstOrDefaultAsync(s => s.SchedName == scheduleName);

               if (schedule == null)
                    throw new KeyNotFoundException("Horaire non trouvé.");

               await RequireEditableAsync(empCode, date);

               // Choisir un horaire pour un jour déjà rempli remplace le précédent.
               var sameDay = await _context.EmployeeSchedules
                   .FirstOrDefaultAsync(es => es.EmpCode == empCode && es.SchedDate == date.Date);
               if (sameDay != null)
               {
                    sameDay.SchedName = scheduleName;
                    sameDay.StartTime = schedule.SchedStartTime;
                    sameDay.EndTime = schedule.SchedEndTime;
                    await _context.SaveChangesAsync();
                    return true;
               }

               var employeeSchedule = new EmployeeSchedule
               {
                    EmpCode = empCode,
                    SchedName = scheduleName,
                    SchedDate = date.Date,
                    StartTime = schedule.SchedStartTime,
                    EndTime = schedule.SchedEndTime,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeSchedules.AddAsync(employeeSchedule);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UpdateEmployeeScheduleAsync(int scheduleCode, CreateEmployeeScheduleDto scheduleDto)
          {
               var employeeSchedule = await _context.EmployeeSchedules
                   .FindAsync(scheduleCode);

               if (employeeSchedule == null)
                    return false;

               await RequireEditableAsync(employeeSchedule.EmpCode, employeeSchedule.SchedDate);
               await RequireEditableAsync(employeeSchedule.EmpCode, scheduleDto.SchedDate);

               if (!string.IsNullOrEmpty(scheduleDto.SchedRemark) && !WorktimeRules.Remarks.Contains(scheduleDto.SchedRemark))
                    throw new InvalidOperationException("Remarque invalide : AMO, DSO, OFO ou TJO.");

               if (await _context.EmployeeSchedules.AnyAsync(es => es.EmpSchedCode != scheduleCode &&
                        es.EmpCode == employeeSchedule.EmpCode && es.SchedDate == scheduleDto.SchedDate.Date))
                    throw new InvalidOperationException("Cet employé a déjà un horaire à cette date.");

               if (!string.IsNullOrEmpty(scheduleDto.SchedName))
               {
                    if (!await _context.Schedules.AnyAsync(x => x.SchedName == scheduleDto.SchedName))
                         throw new KeyNotFoundException("Horaire non trouvé.");
                    employeeSchedule.SchedName = scheduleDto.SchedName;
               }
               employeeSchedule.SchedDate = scheduleDto.SchedDate.Date;
               employeeSchedule.StartTime = scheduleDto.StartTime;
               employeeSchedule.EndTime = scheduleDto.EndTime;
               employeeSchedule.SchedRemark = string.IsNullOrEmpty(scheduleDto.SchedRemark) ? null : scheduleDto.SchedRemark;
               employeeSchedule.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          /// <summary>Grille d'une semaine : chaque agent, son poste et ses sept jours.</summary>
          public async Task<List<WeekScheduleDto>> GetWeekAsync(DateTime date, string stationCode, string search)
          {
               var start = WorktimeRules.WeekStart(date);
               var end = start.AddDays(7);

               var query = _context.EmployeePis.Where(e => e.EmpStatus == "Actif");
               if (stationCode != "")
                    query = query.Where(e => e.Assignments.Any(a => a.StationCode == stationCode && a.AssStatus == "Actif"));
               if (search != "")
                    query = query.Where(e => e.EmpCode.Contains(search) || (e.EmpFirstname + " " + e.EmpLastname + " " + e.EmpFirstname).Contains(search));

               var rows = await query.OrderBy(e => e.EmpLastname).ThenBy(e => e.EmpFirstname)
                    .Select(e => new WeekScheduleDto
                    {
                         EmpCode = e.EmpCode,
                         EmployeeName = e.EmpLastname + ", " + e.EmpFirstname,
                         Station = e.Assignments.Where(a => a.AssStatus == "Actif").OrderByDescending(a => a.AssDate).Select(a => a.Station.Sname).FirstOrDefault(),
                         Locked = e.Worktimes.Any(w => w.EktPeriodStart == start && !w.Reopened)
                    }).ToListAsync();

               var codes = rows.Select(r => r.EmpCode).ToList();
               var days = await _context.EmployeeSchedules
                    .Where(d => codes.Contains(d.EmpCode) && d.SchedDate >= start && d.SchedDate < end)
                    .OrderBy(d => d.SchedDate).ToListAsync();

               foreach (var row in rows)
                    row.Days = days.Where(d => d.EmpCode == row.EmpCode).Select(d => new ScheduleDayDto
                    {
                         SchedDate = d.SchedDate, SchedName = d.SchedName, StartTime = d.StartTime, EndTime = d.EndTime, SchedRemark = d.SchedRemark
                    }).ToList();
               return rows;
          }

          /// <summary>Enregistre la semaine d'un employé ; un jour absent de la liste est vidé.</summary>
          public async Task SaveWeekAsync(string empCode, DateTime date, List<ScheduleDayDto> days)
          {
               var start = WorktimeRules.WeekStart(date);
               if (!await _context.EmployeePis.AnyAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif"))
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");
               await RequireEditableAsync(empCode, start);

               if (days.Any(d => WorktimeRules.WeekStart(d.SchedDate) != start) || days.GroupBy(d => d.SchedDate.Date).Any(g => g.Count() > 1))
                    throw new InvalidOperationException("Chaque jour de la semaine ne peut apparaître qu'une fois.");
               if (days.Any(d => !string.IsNullOrEmpty(d.SchedRemark) && !WorktimeRules.Remarks.Contains(d.SchedRemark)))
                    throw new InvalidOperationException("Remarque invalide : AMO, DSO, OFO ou TJO.");
               var names = days.Select(d => d.SchedName).Distinct().ToList();
               if (await _context.Schedules.CountAsync(x => names.Contains(x.SchedName)) != names.Count)
                    throw new KeyNotFoundException("Horaire non trouvé.");

               var existing = await _context.EmployeeSchedules
                    .Where(d => d.EmpCode == empCode && d.SchedDate >= start && d.SchedDate < start.AddDays(7)).ToListAsync();
               foreach (var day in days)
               {
                    var row = existing.FirstOrDefault(d => d.SchedDate.Date == day.SchedDate.Date);
                    if (row == null) _context.EmployeeSchedules.Add(row = new EmployeeSchedule { EmpCode = empCode, SchedDate = day.SchedDate.Date });
                    row.SchedName = day.SchedName;
                    row.StartTime = day.StartTime;
                    row.EndTime = day.EndTime;
                    row.SchedRemark = string.IsNullOrEmpty(day.SchedRemark) ? null : day.SchedRemark;
               }
               // Une semaine rouverte garde sa ligne de temps de travail, qui cite un
               // horaire : elle sera regénérée, on la retire avec les jours vidés.
               var removed = existing.Where(d => days.All(x => x.SchedDate.Date != d.SchedDate.Date)).ToList();
               if (removed.Count > 0)
               {
                    _context.EmployeeWorktimes.RemoveRange(await _context.EmployeeWorktimes
                         .Where(w => w.EmpCode == empCode && w.EktPeriodStart == start).ToListAsync());
                    _context.EmployeeSchedules.RemoveRange(removed);
               }
               await _context.SaveChangesAsync();
          }

          /// <summary>
          /// Un horaire se prépare jusqu'à trois mois après le mois en cours, et ne
          /// bouge plus une fois le temps de travail de sa semaine généré.
          /// </summary>
          private async Task RequireEditableAsync(string empCode, DateTime date)
          {
               var limit = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1).AddMonths(4);
               if (date >= limit)
                    throw new InvalidOperationException("Un horaire se prépare au plus trois mois à l'avance.");

               var week = WorktimeRules.WeekStart(date);
               if (await _context.EmployeeWorktimes.AnyAsync(w => w.EmpCode == empCode && w.EktPeriodStart == week && !w.Reopened))
                    throw new InvalidOperationException("Le temps de travail de cette semaine est généré : elle n'est plus modifiable.");
          }

          public async Task<bool> GenerateWeeklyScheduleAsync(string stationCode, DateTime weekStart)
          {
               var weekEnd = weekStart.AddDays(6);

               // Trouver les employés assignés au poste
               var employeeCodes = await _context.EmployeeAssignments
                   .Where(a => a.StationCode == stationCode && a.AssStatus == "Actif")
                   .Select(a => a.EmpCode)
                   .ToListAsync();

               // Récupérer les horaires par défaut
               var defaultSchedule = await _context.Schedules
                   .FirstOrDefaultAsync(s => s.SchedName == "Défaut") ??
                   await _context.Schedules.FirstOrDefaultAsync();

               if (defaultSchedule == null)
                    throw new InvalidOperationException("Aucun horaire par défaut trouvé.");

               // Générer les horaires pour chaque employé
               foreach (var empCode in employeeCodes)
               {
                    for (var date = weekStart; date <= weekEnd; date = date.AddDays(1))
                    {
                         if (date.DayOfWeek != DayOfWeek.Sunday) // Exemple: pas de travail le dimanche
                         {
                              try
                              {
                                   await AssignScheduleToEmployeeAsync(empCode, defaultSchedule.SchedName, date);
                              }
                              catch
                              {
                                   // Ignorer les erreurs (conflits, etc.)
                              }
                         }
                    }
               }

               return true;
          }

          public async Task<bool> GenerateMonthlyScheduleAsync(string stationCode, int month, int year)
          {
               var startDate = new DateTime(year, month, 1);
               var endDate = startDate.AddMonths(1).AddDays(-1);

               var currentDate = startDate;
               while (currentDate <= endDate)
               {
                    var weekStart = currentDate;
                    await GenerateWeeklyScheduleAsync(stationCode, weekStart);
                    currentDate = currentDate.AddDays(7);
               }

               return true;
          }

          public async Task<decimal> CalculateHoursForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var schedules = await _context.EmployeeSchedules
                   .Where(es => es.EmpCode == empCode &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .ToListAsync();

               var totalHours = 0m;
               foreach (var schedule in schedules)
               {
                    totalHours += WorktimeRules.HoursOf(schedule);
               }

               return totalHours;
          }

          public async Task<EmployeeScheduleSummaryDto> GetScheduleSummaryForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate)
          {
               var schedules = await _context.EmployeeSchedules
                   .Where(es => es.EmpCode == empCode &&
                               es.SchedDate >= startDate &&
                               es.SchedDate <= endDate)
                   .ToListAsync();

               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               var totalHours = 0m;
               var absences = 0;
               var leaves = 0;

               foreach (var schedule in schedules)
               {
                    totalHours += WorktimeRules.HoursOf(schedule);

                    if (schedule.SchedRemark == "AMO")
                         absences++;
                    else if (schedule.SchedRemark == "OFO")
                         leaves++;
               }

               // Récupérer les heures supplémentaires
               var overtime = await _context.EmployeeWorktimes
                   .Where(w => w.EmpCode == empCode &&
                              w.EktPeriodStart >= startDate &&
                              w.EktPeriodEnd <= endDate)
                   .SumAsync(w => w.EktRegtime);

               // Calculer les heures régulières (exemple: 8h par jour)
               var regularHours = schedules.Count * 8;

               return new EmployeeScheduleSummaryDto
               {
                    EmpCode = empCode,
                    EmployeeName = employee != null ? $"{employee.EmpFirstname} {employee.EmpLastname}" : "",
                    StartDate = startDate,
                    EndDate = endDate,
                    TotalDaysWorked = schedules.Count,
                    TotalHoursWorked = totalHours,
                    RegularHours = Math.Min(totalHours, regularHours),
                    OvertimeHours = Math.Max(0, totalHours - regularHours),
                    Absences = absences,
                    Leaves = leaves
               };
          }

          public async Task<bool> IsScheduleConflictAsync(string empCode, DateTime date, TimeSpan startTime, TimeSpan endTime)
          {
               var conflict = await _context.EmployeeSchedules
                   .AnyAsync(es => es.EmpCode == empCode &&
                                  es.SchedDate == date &&
                                  ((startTime >= es.StartTime && startTime < es.EndTime) ||
                                   (endTime > es.StartTime && endTime <= es.EndTime) ||
                                   (startTime <= es.StartTime && endTime >= es.EndTime)));

               return conflict;
          }
     }
}