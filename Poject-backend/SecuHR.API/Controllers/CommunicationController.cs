using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.CommunicationRead)]
     public class CommunicationController : BaseApiController
     {
          private readonly ICommunicationService _service;

          public CommunicationController(ICommunicationService service)
          {
               _service = service;
          }

          private string CurrentUser => User.Identity?.Name ?? "";

          // ---------- Messages ----------

          [HttpGet("messages/inbox")]
          public async Task<IActionResult> GetInbox([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
          {
               var result = await _service.GetInboxAsync(CurrentUser, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("messages/sent")]
          public async Task<IActionResult> GetSent([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
          {
               var result = await _service.GetSentAsync(CurrentUser, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("messages/unread-count")]
          public async Task<IActionResult> GetUnreadCount()
          {
               var count = await _service.GetUnreadCountAsync(CurrentUser);
               return ApiResponse(new { Count = count });
          }

          [HttpGet("messages/{id}")]
          public async Task<IActionResult> GetMessage(int id)
          {
               try
               {
                    var result = await _service.GetMessageByIdAsync(id, CurrentUser);
                    return ApiResponse(result);
               }
               catch (KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (UnauthorizedAccessException ex)
               {
                    return ApiForbidden(ex.Message);
               }
          }

          [HttpPost("messages")]
          public async Task<IActionResult> SendMessage([FromBody] CreateMessageDto dto)
          {
               try
               {
                    var result = await _service.SendMessageAsync(dto, CurrentUser);
                    return ApiCreated(result, "Message envoyé avec succès");
               }
               catch (KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("messages/{id}")]
          public async Task<IActionResult> DeleteMessage(int id)
          {
               try
               {
                    var result = await _service.DeleteMessageAsync(id, CurrentUser);
                    if (!result)
                         return ApiNotFound("Message non trouvé");
                    return ApiNoContent("Message supprimé avec succès");
               }
               catch (UnauthorizedAccessException ex)
               {
                    return ApiForbidden(ex.Message);
               }
          }

          // ---------- Annonces ----------

          [HttpGet("announcements")]
          public async Task<IActionResult> GetAnnouncements([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] int? branchId = null, [FromQuery] bool activeOnly = true)
          {
               var result = await _service.GetAnnouncementsAsync(page, pageSize, branchId, activeOnly);
               return ApiResponse(result);
          }

          [HttpPost("announcements")]
          [Authorize(Roles = AccessRoles.CommunicationWrite)]
          public async Task<IActionResult> CreateAnnouncement([FromBody] CreateAnnouncementDto dto)
          {
               try
               {
                    var result = await _service.CreateAnnouncementAsync(dto, CurrentUser);
                    return ApiCreated(result, "Annonce publiée avec succès");
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("announcements/{id}")]
          [Authorize(Roles = AccessRoles.CommunicationWrite)]
          public async Task<IActionResult> UpdateAnnouncement(int id, [FromBody] UpdateAnnouncementDto dto)
          {
               try
               {
                    var result = await _service.UpdateAnnouncementAsync(id, dto);
                    return ApiResponse(result, "Annonce mise à jour avec succès");
               }
               catch (KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("announcements/{id}")]
          [Authorize(Roles = AccessRoles.CommunicationWrite)]
          public async Task<IActionResult> DeleteAnnouncement(int id)
          {
               var result = await _service.DeleteAnnouncementAsync(id);
               if (!result)
                    return ApiNotFound("Annonce non trouvée");
               return ApiNoContent("Annonce supprimée avec succès");
          }
     }
}
