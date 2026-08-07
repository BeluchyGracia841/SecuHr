using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des bénéfices
     /// </summary>
     public interface IBenefitService : IBaseService<CreateBenefitDto, UpdateBenefitDto, BenefitResponseDto>
     {
          Task<BenefitResponseDto> GetBenefitByNameAsync(string name);
          Task<PagedResultDto<BenefitResponseDto>> GetBenefitsWithEligibilityAsync(string eligibility, int page = 1, int pageSize = 10);
          Task<int> GetEmployeeCountWithBenefitAsync(int benefitCode);
          Task<bool> IsBenefitActiveAsync(int benefitCode);
     }
}