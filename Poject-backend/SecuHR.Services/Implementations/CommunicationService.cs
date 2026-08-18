using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SecurHR.Services.Implementations
{
     public class CommunicationService : ICommunicationService
     {
          private readonly SecurHRDbContext _context;

          public CommunicationService(SecurHRDbContext context)
          {
               _context = context;
          }

          // ============================================
          // MESSAGES
          // ============================================

          public async Task<PagedResultDto<MessageResponseDto>> GetInboxAsync(string username, int page, int pageSize)
          {
               var query = _context.Messages
                    .Include(m => m.Sender).ThenInclude(s => s.UserInvitation)
                    .Include(m => m.Recipient).ThenInclude(r => r.UserInvitation)
                    .Where(m => m.RecipientUsername == username)
                    .OrderByDescending(m => m.CreatedAt);

               return await PaginateAsync(query, page, pageSize);
          }

          public async Task<PagedResultDto<MessageResponseDto>> GetSentAsync(string username, int page, int pageSize)
          {
               var query = _context.Messages
                    .Include(m => m.Sender).ThenInclude(s => s.UserInvitation)
                    .Include(m => m.Recipient).ThenInclude(r => r.UserInvitation)
                    .Where(m => m.SenderUsername == username)
                    .OrderByDescending(m => m.CreatedAt);

               return await PaginateAsync(query, page, pageSize);
          }

          public async Task<MessageResponseDto> GetMessageByIdAsync(int id, string username)
          {
               var message = await _context.Messages
                    .Include(m => m.Sender).ThenInclude(s => s.UserInvitation)
                    .Include(m => m.Recipient).ThenInclude(r => r.UserInvitation)
                    .FirstOrDefaultAsync(m => m.Id == id);

               if (message == null)
                    throw new KeyNotFoundException($"Message {id} non trouvé.");

               if (message.SenderUsername != username && message.RecipientUsername != username)
                    throw new UnauthorizedAccessException("Vous n'avez pas accès à ce message.");

               if (message.RecipientUsername == username && !message.IsRead)
               {
                    message.IsRead = true;
                    message.ReadAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();
               }

               return ToDto(message);
          }

          public async Task<MessageResponseDto> SendMessageAsync(CreateMessageDto dto, string senderUsername)
          {
               var recipientExists = await _context.UserDbs.AnyAsync(u => u.Username == dto.RecipientUsername);
               if (!recipientExists)
                    throw new KeyNotFoundException("Destinataire introuvable.");

               var message = new Message
               {
                    SenderUsername = senderUsername,
                    RecipientUsername = dto.RecipientUsername,
                    Subject = dto.Subject,
                    Body = dto.Body,
               };

               await _context.Messages.AddAsync(message);
               await _context.SaveChangesAsync();

               var saved = await _context.Messages
                    .Include(m => m.Sender).ThenInclude(s => s.UserInvitation)
                    .Include(m => m.Recipient).ThenInclude(r => r.UserInvitation)
                    .FirstAsync(m => m.Id == message.Id);

               return ToDto(saved);
          }

          public async Task<bool> DeleteMessageAsync(int id, string username)
          {
               var message = await _context.Messages.FindAsync(id);
               if (message == null)
                    return false;

               if (message.SenderUsername != username && message.RecipientUsername != username)
                    throw new UnauthorizedAccessException("Vous n'avez pas accès à ce message.");

               _context.Messages.Remove(message);
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<int> GetUnreadCountAsync(string username)
          {
               return await _context.Messages
                    .CountAsync(m => m.RecipientUsername == username && !m.IsRead);
          }

          private static async Task<PagedResultDto<MessageResponseDto>> PaginateAsync(IOrderedQueryable<Message> query, int page, int pageSize)
          {
               var totalCount = await query.CountAsync();
               var items = await query
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .ToListAsync();

               return new PagedResultDto<MessageResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = items.Select(ToDto),
               };
          }

          private static MessageResponseDto ToDto(Message m) => new MessageResponseDto
          {
               Id = m.Id,
               SenderUsername = m.SenderUsername,
               SenderName = FullName(m.Sender),
               RecipientUsername = m.RecipientUsername,
               RecipientName = FullName(m.Recipient),
               Subject = m.Subject,
               Body = m.Body,
               IsRead = m.IsRead,
               ReadAt = m.ReadAt,
               CreatedAt = m.CreatedAt,
          };

          private static string FullName(UserDb user)
          {
               if (user?.UserInvitation == null)
                    return user?.Username ?? "";
               return $"{user.UserInvitation.FirstName} {user.UserInvitation.LastName}".Trim();
          }

          // ============================================
          // ANNONCES
          // ============================================

          public async Task<PagedResultDto<AnnouncementResponseDto>> GetAnnouncementsAsync(int page, int pageSize, int? branchId, bool activeOnly)
          {
               var query = _context.Announcements
                    .Include(a => a.Author).ThenInclude(au => au.UserInvitation)
                    .Include(a => a.Branch)
                    .AsQueryable();

               if (activeOnly)
                    query = query.Where(a => a.IsActive);

               // Une annonce ciblant une branche précise est visible par cette
               // branche ET par les annonces globales (BranchId == null).
               if (branchId.HasValue)
                    query = query.Where(a => a.BranchId == null || a.BranchId == branchId.Value);

               var ordered = query.OrderByDescending(a => a.CreatedAt);
               var totalCount = await ordered.CountAsync();
               var items = await ordered
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .ToListAsync();

               return new PagedResultDto<AnnouncementResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = items.Select(ToDto),
               };
          }

          public async Task<AnnouncementResponseDto> CreateAnnouncementAsync(CreateAnnouncementDto dto, string authorUsername)
          {
               var announcement = new Announcement
               {
                    Title = dto.Title,
                    Body = dto.Body,
                    AuthorUsername = authorUsername,
                    BranchId = dto.BranchId,
                    IsActive = true,
                    PublishedAt = DateTime.UtcNow,
               };

               await _context.Announcements.AddAsync(announcement);
               await _context.SaveChangesAsync();

               var saved = await _context.Announcements
                    .Include(a => a.Author).ThenInclude(au => au.UserInvitation)
                    .Include(a => a.Branch)
                    .FirstAsync(a => a.Id == announcement.Id);

               return ToDto(saved);
          }

          public async Task<AnnouncementResponseDto> UpdateAnnouncementAsync(int id, UpdateAnnouncementDto dto)
          {
               var announcement = await _context.Announcements
                    .Include(a => a.Author).ThenInclude(au => au.UserInvitation)
                    .Include(a => a.Branch)
                    .FirstOrDefaultAsync(a => a.Id == id);

               if (announcement == null)
                    throw new KeyNotFoundException($"Annonce {id} non trouvée.");

               if (dto.Title != null) announcement.Title = dto.Title;
               if (dto.Body != null) announcement.Body = dto.Body;
               if (dto.BranchId.HasValue) announcement.BranchId = dto.BranchId;
               if (dto.IsActive.HasValue) announcement.IsActive = dto.IsActive.Value;

               await _context.SaveChangesAsync();
               return ToDto(announcement);
          }

          public async Task<bool> DeleteAnnouncementAsync(int id)
          {
               var announcement = await _context.Announcements.FindAsync(id);
               if (announcement == null)
                    return false;

               _context.Announcements.Remove(announcement);
               await _context.SaveChangesAsync();
               return true;
          }

          private static AnnouncementResponseDto ToDto(Announcement a) => new AnnouncementResponseDto
          {
               Id = a.Id,
               Title = a.Title,
               Body = a.Body,
               AuthorUsername = a.AuthorUsername,
               AuthorName = FullName(a.Author),
               BranchId = a.BranchId,
               BranchName = a.Branch?.BranchName,
               IsActive = a.IsActive,
               PublishedAt = a.PublishedAt,
               CreatedAt = a.CreatedAt,
          };
     }
}
