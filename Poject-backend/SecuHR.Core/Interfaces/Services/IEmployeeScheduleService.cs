using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des horaires des employés
     /// </summary>
     public interface IEmployeeScheduleService
     {
          Task<System.Collections.Generic.List<WeekScheduleDto>> GetWeekAsync(DateTime date, string stationCode, string search);
          Task SaveWeekAsync(string empCode, DateTime date, System.Collections.Generic.List<ScheduleDayDto> days);
          Task<PagedResultDto<EmployeeScheduleResponseDto>> GetSchedulesForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EmployeeScheduleResponseDto>> GetSchedulesForStationAsync(string stationCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<bool> AssignScheduleToEmployeeAsync(string empCode, string scheduleName, DateTime date);
          Task<bool> UpdateEmployeeScheduleAsync(int scheduleCode, CreateEmployeeScheduleDto scheduleDto);
          Task<bool> GenerateWeeklyScheduleAsync(string stationCode, DateTime weekStart);
          Task<bool> GenerateMonthlyScheduleAsync(string stationCode, int month, int year);
          Task<decimal> CalculateHoursForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate);
          Task<EmployeeScheduleSummaryDto> GetScheduleSummaryForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate);
          Task<bool> IsScheduleConflictAsync(string empCode, DateTime date, TimeSpan startTime, TimeSpan endTime);
     }

     public class WeekScheduleDto
     {
          public string EmpCode { get; set; } = "";
          public string EmployeeName { get; set; } = "";
          public string? Station { get; set; }
          /// <summary>Temps de travail généré : la semaine n'est plus modifiable.</summary>
          public bool Locked { get; set; }
          public System.Collections.Generic.List<ScheduleDayDto> Days { get; set; } = new();
     }

     public class ScheduleDayDto
     {
          public DateTime SchedDate { get; set; }
          public string SchedName { get; set; } = "";
          public TimeSpan StartTime { get; set; }
          public TimeSpan EndTime { get; set; }
          public string? SchedRemark { get; set; }
     }

     public class CreateEmployeeScheduleDto
     {
          public string SchedName { get; set; }
          public DateTime SchedDate { get; set; }
          public TimeSpan StartTime { get; set; }
          public TimeSpan EndTime { get; set; }
          public string? SchedRemark { get; set; }
     }

     public class EmployeeScheduleResponseDto
     {
          public int EmpSchedCode { get; set; }
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public string SchedName { get; set; }
          public string SchedAbrev { get; set; }
          public DateTime SchedDate { get; set; }
          public TimeSpan StartTime { get; set; }
          public TimeSpan EndTime { get; set; }
          public decimal TotalHours => (decimal)(EndTime < StartTime ? EndTime - StartTime + TimeSpan.FromHours(24) : EndTime - StartTime).TotalHours;
          public string SchedRemark { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class EmployeeScheduleSummaryDto
     {
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public DateTime StartDate { get; set; }
          public DateTime EndDate { get; set; }
          public int TotalDaysWorked { get; set; }
          public decimal TotalHoursWorked { get; set; }
          public decimal RegularHours { get; set; }
          public decimal OvertimeHours { get; set; }
          public int Absences { get; set; }
          public int Leaves { get; set; }
     }
}