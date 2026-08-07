using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des prêts et avances
     /// </summary>
     public interface ISalaryLoanService : IBaseService<CreateSalaryLoanDto, UpdateSalaryLoanDto, SalaryLoanResponseDto>
     {
          Task<SalaryLoanResponseDto> GetLoanByNameAsync(string name);
          Task<PagedResultDto<SalaryLoanResponseDto>> GetLoansByCategoryAsync(string category, int page = 1, int pageSize = 10);
          Task<bool> IsEmployeeEligibleForLoanAsync(string empCode, int loanCode);
          Task<decimal> CalculateLoanInterestAsync(int loanCode, decimal amount, int term);
          Task<int> GetActiveLoanCountForEmployeeAsync(string empCode);
     }
}