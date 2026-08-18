using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Messagerie interne (messages directs entre utilisateurs) et annonces
     /// (diffusion globale ou ciblée par branche).
     /// </summary>
     public interface ICommunicationService
     {
          // Messages
          Task<PagedResultDto<MessageResponseDto>> GetInboxAsync(string username, int page, int pageSize);
          Task<PagedResultDto<MessageResponseDto>> GetSentAsync(string username, int page, int pageSize);
          Task<MessageResponseDto> GetMessageByIdAsync(int id, string username);
          Task<MessageResponseDto> SendMessageAsync(CreateMessageDto dto, string senderUsername);
          Task<bool> DeleteMessageAsync(int id, string username);
          Task<int> GetUnreadCountAsync(string username);

          // Annonces
          Task<PagedResultDto<AnnouncementResponseDto>> GetAnnouncementsAsync(int page, int pageSize, int? branchId, bool activeOnly);
          Task<AnnouncementResponseDto> CreateAnnouncementAsync(CreateAnnouncementDto dto, string authorUsername);
          Task<AnnouncementResponseDto> UpdateAnnouncementAsync(int id, UpdateAnnouncementDto dto);
          Task<bool> DeleteAnnouncementAsync(int id);
     }
}
