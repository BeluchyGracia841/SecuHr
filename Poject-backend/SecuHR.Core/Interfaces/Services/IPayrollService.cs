using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des paies
     /// </summary>
     public interface IPayrollService : IBaseService<CreatePayrollDto, UpdatePayrollDto, PayrollResponseDto>
     {
          Task<PayrollResponseDto> GetPayrollByCodeAsync(string code);
          Task<PagedResultDto<PayrollResponseDto>> GetPayrollsByPeriodAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<PagedResultDto<PayrollResponseDto>> GetPayrollsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<string> GeneratePayrollAsync(CreatePayrollDto payrollDto);
          Task<bool> PostPayrollAsync(string payrollCode);
          Task<bool> UnpostPayrollAsync(string payrollCode);
          Task<bool> RegeneratePayrollAsync(string payrollCode);
          Task<PayrollSummaryDto> GetPayrollSummaryAsync(string payrollCode);

          // ✅ CORRIGÉ : Retourne un decimal pour l'interface
          Task<decimal> CalculateEmployeePayrollAsync(string empCode, DateTime startDate, DateTime endDate);

          Task<bool> UpdateEmployeePayrollAsync(string payrollCode, string empCode, UpdateEmployeePayrollDto employeePayrollDto);
          Task<bool> ValidatePayrollAsync(string payrollCode);
          Task<PayrollTotalsDto> GetPayrollTotalsAsync(string payrollCode);
     }

     public class UpdateEmployeePayrollDto
     {
          public decimal EmpyrBacklog { get; set; }
          public Dictionary<string, decimal>? LoanAdjustments { get; set; }
     }

     public class PayrollSummaryDto
     {
          public string PayrollCode { get; set; }
          public string PayrollName { get; set; }
          public DateTime PeriodStart { get; set; }
          public DateTime PeriodEnd { get; set; }
          public int TotalEmployees { get; set; }
          public decimal TotalGrossSalary { get; set; }
          public decimal TotalBenefits { get; set; }
          public decimal TotalOvertime { get; set; }
          public decimal TotalDeductions { get; set; }
          public decimal TotalLoans { get; set; }
          public decimal TotalSanctions { get; set; }
          public decimal TotalNetSalary { get; set; }
          public string Status { get; set; }
     }

     public class PayrollTotalsDto
     {
          public decimal TotalGrossSalary { get; set; }
          public decimal TotalBenefits { get; set; }
          public decimal TotalOvertime { get; set; }
          public decimal TotalDeductions { get; set; }
          public decimal TotalLoans { get; set; }
          public decimal TotalSanctions { get; set; }
          public decimal TotalNetSalary { get; set; }
          public Dictionary<string, decimal> BenefitBreakdown { get; set; }
          public Dictionary<string, decimal> DeductionBreakdown { get; set; }
          public Dictionary<string, decimal> LoanBreakdown { get; set; }
          public Dictionary<string, decimal> OvertimeBreakdown { get; set; }
          public Dictionary<string, decimal> SanctionBreakdown { get; set; }
     }
}