using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des aspirants/candidats
     /// </summary>
     public interface IApplicantService : IBaseService<CreateApplicantDto, UpdateApplicantDto, ApplicantResponseDto>
     {
          Task<ApplicantResponseDto> GetApplicantByCodeAsync(string code);
          Task<PagedResultDto<ApplicantResponseDto>> GetApplicantsByStatusAsync(string status, int page = 1, int pageSize = 10);
          Task<bool> UpdateApplicantStatusAsync(string apCode, string status, string comment);
          Task<bool> AddReferenceToApplicantAsync(string apCode, int trefCode);
          Task<bool> RemoveReferenceFromApplicantAsync(string apCode, int trefCode);
          Task<bool> SubmitApplicantFilesAsync(string apCode, string fileList);
          Task<bool> EvaluateApplicantAsync(string apCode, int writtenScore, int physicalTest, string healthStatus);
          Task<bool> HireApplicantAsync(string apCode);
          Task<PagedResultDto<ApplicantResponseDto>> SearchApplicantsAsync(string searchTerm, string status, int page = 1, int pageSize = 10);
     }
}