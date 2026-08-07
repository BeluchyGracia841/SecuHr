using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des prêts des employés
     /// </summary>
     public interface IEmployeeLoanService : IBaseService<CreateEmployeeLoanDto, UpdateEmployeeLoanDto, EmployeeLoanResponseDto>
     {
          Task<PagedResultDto<EmployeeLoanResponseDto>> GetLoansForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<EmployeeLoanBalanceDto> GetLoanBalanceAsync(int loanCode);
          Task<decimal> CalculateLoanPaymentAsync(int loanCode);
          Task<bool> ProcessLoanPaymentAsync(int loanCode, decimal amount);
          Task<bool> CloseLoanAsync(int loanCode);
          Task<decimal> GetTotalOutstandingLoansAsync();
          Task<decimal> GetTotalOutstandingLoansForEmployeeAsync(string empCode);
          Task<PagedResultDto<EmployeeLoanResponseDto>> GetActiveLoansAsync(int page = 1, int pageSize = 10);
          Task<bool> IsEmployeeEligibleForNewLoanAsync(string empCode);
     }

     public class EmployeeLoanBalanceDto
     {
          public int LoanCode { get; set; }
          public decimal TotalDebt { get; set; }
          public decimal PaidAmount { get; set; }
          public decimal RemainingBalance { get; set; }
          public int RemainingTerms { get; set; }
          public decimal NextPayment { get; set; }
          public string Status { get; set; }
     }
}