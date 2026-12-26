using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des temps de travail des employés
     /// </summary>
     public interface IEmployeeWorktimeService
     {
          Task<PagedResultDto<EmployeeWorktimeResponseDto>> GetWorktimesForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EmployeeWorktimeResponseDto>> GetWorktimesForPeriodAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<int> GenerateWorktimeForPeriodAsync(DateTime startDate, DateTime endDate, string? stationCode = null);
          Task<List<WorktimeWeekDto>> GetReopenableWeeksAsync();
          Task<int> ReopenWeekAsync(DateTime weekStart);
          Task<bool> GenerateWorktimeForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate);
          Task<EmployeeWorktimeSummaryDto> GetWorktimeSummaryForEmployeeAsync(string empCode, DateTime startDate, DateTime endDate);
          Task<decimal> CalculateOvertimeHoursAsync(string empCode, DateTime startDate, DateTime endDate);
          Task<bool> UpdateWorktimeAsync(int worktimeCode, UpdateEmployeeWorktimeDto worktimeDto);
          Task<bool> ValidateWorktimeAsync(int worktimeCode);
          Task<decimal> GetTotalWorktimeForPeriodAsync(DateTime startDate, DateTime endDate);
     }

     public class WorktimeWeekDto
     {
          public DateTime StartDate { get; set; }
          public DateTime EndDate { get; set; }
          public string Display { get; set; } = "";
          public bool Reopened { get; set; }
     }

     public class UpdateEmployeeWorktimeDto
     {
          public decimal EktRegtime { get; set; }
          public decimal? OvertimeHours { get; set; }
          public string? Comment { get; set; }
     }

     public class EmployeeWorktimeResponseDto
     {
          public int EktCode { get; set; }
          public string EmpCode { get; set; }
          public string EmpFullname { get; set; }
          public string EmpId { get; set; }
          public string EmpStation { get; set; }
          public DateTime EktPeriodStart { get; set; }
          public DateTime EktPeriodEnd { get; set; }
          public decimal EktWorkdays { get; set; }
          public string WortimeName { get; set; }
          public decimal EktRegtime { get; set; }
          public decimal OvertimeHours { get; set; }
          public Dictionary<string, decimal> Overtimes { get; set; } = new();
          public bool Reopened { get; set; }
          public decimal TotalHours => EktRegtime + OvertimeHours;
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }

     public class EmployeeWorktimeSummaryDto
     {
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public DateTime StartDate { get; set; }
          public DateTime EndDate { get; set; }
          public int TotalWorkdays { get; set; }
          public decimal TotalRegularHours { get; set; }
          public decimal TotalOvertimeHours { get; set; }
          public decimal TotalHours { get; set; }
          public decimal AverageHoursPerDay { get; set; }
     }
}