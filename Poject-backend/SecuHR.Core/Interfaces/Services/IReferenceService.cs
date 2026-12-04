using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des références (employés et tierces personnes)
     /// </summary>
     public interface IReferenceService
     {
          Task<PagedResultDto<ReferenceLinkResponseDto>> GetReferencesForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<PagedResultDto<ReferenceLinkResponseDto>> GetReferencesForApplicantAsync(string apCode, int page = 1, int pageSize = 10);
          Task<ThirdReferenceResponseDto> AddThirdReferenceAsync(CreateThirdReferenceDto referenceDto);
          Task<bool> AddReferenceToEmployeeAsync(string empCode, int trefCode);
          Task<bool> AddReferenceToApplicantAsync(string apCode, int trefCode);
          Task<bool> RemoveReferenceAsync(int referenceCode);
          Task<bool> UpdateThirdReferenceAsync(int trefCode, UpdateThirdReferenceDto referenceDto);
          Task<PagedResultDto<ThirdReferenceResponseDto>> GetAllThirdReferencesAsync(int page = 1, int pageSize = 10);
          Task<ThirdReferenceResponseDto> GetThirdReferenceByIdAsync(int trefCode);
     }

     public class CreateThirdReferenceDto
     {
          public string RefFullname { get; set; }
          public string RefTitle { get; set; }
          public string RefOrganizations { get; set; }
          public string? RefEmail { get; set; }
          public string RefPhone { get; set; }
          public int? AddressCode { get; set; }
     }

     public class UpdateThirdReferenceDto
     {
          public string RefFullname { get; set; }
          public string RefTitle { get; set; }
          public string RefOrganizations { get; set; }
          public string? RefEmail { get; set; }
          public string RefPhone { get; set; }
          public int? AddressCode { get; set; }
     }

     public class ThirdReferenceResponseDto
     {
          public int TrefCode { get; set; }
          public string RefFullname { get; set; }
          public string RefTitle { get; set; }
          public string RefOrganizations { get; set; }
          public string? RefEmail { get; set; }
          public string RefPhone { get; set; }
          public int? AddressCode { get; set; }
          public AddressResponseDto Address { get; set; }
          public int ReferenceCount { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}