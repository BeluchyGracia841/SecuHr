using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des salaires des employés
     /// </summary>
     public interface IEmployeeSalaryService : IBaseService<CreateEmployeeSalaryDto, UpdateEmployeeSalaryDto, EmployeeSalaryResponseDto>
     {
          Task<EmployeeSalaryResponseDto> GetCurrentSalaryForEmployeeAsync(string empCode);
          Task<PagedResultDto<EmployeeSalaryResponseDto>> GetSalaryHistoryForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<decimal> CalculateHourlySalaryAsync(string empCode);
          Task<decimal> CalculateDailySalaryAsync(string empCode);
          Task<decimal> CalculateMonthlySalaryAsync(string empCode);
          Task<bool> UpdateSalaryForEmployeeAsync(string empCode, CreateEmployeeSalaryDto salaryDto);
          Task<decimal> GetTotalPayrollForPeriodAsync(System.DateTime startDate, System.DateTime endDate);
     }
}