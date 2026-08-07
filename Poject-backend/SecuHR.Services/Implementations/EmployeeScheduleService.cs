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

               // Vérifier les conflits
               var hasConflict = await IsScheduleConflictAsync(empCode, date, schedule.SchedStartTime, schedule.SchedEndTime);
               if (hasConflict)
                    throw new InvalidOperationException("Conflit d'horaire pour cette date.");

               var employeeSchedule = new EmployeeSchedule
               {
                    EmpCode = empCode,
                    SchedName = scheduleName,
                    SchedDate = date,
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

               // Vérifier les conflits
               var hasConflict = await IsScheduleConflictAsync(
                   employeeSchedule.EmpCode,
                   scheduleDto.SchedDate,
                   scheduleDto.StartTime,
                   scheduleDto.EndTime);

               if (hasConflict)
                    throw new InvalidOperationException("Conflit d'horaire pour cette date.");

               employeeSchedule.SchedDate = scheduleDto.SchedDate;
               employeeSchedule.StartTime = scheduleDto.StartTime;
               employeeSchedule.EndTime = scheduleDto.EndTime;
               employeeSchedule.SchedRemark = scheduleDto.SchedRemark;
               employeeSchedule.UpdatedAt = DateTime.UtcNow;

               _context.EmployeeSchedules.Update(employeeSchedule);
               await _context.SaveChangesAsync();

               return true;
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
                    totalHours += (decimal)(schedule.EndTime - schedule.StartTime).TotalHours;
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
                    totalHours += (decimal)(schedule.EndTime - schedule.StartTime).TotalHours;

                    if (schedule.SchedRemark == "AMO")
                         absences++;
                    else if (schedule.SchedRemark == "Off")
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