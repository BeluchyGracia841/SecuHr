using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class MessageResponseDto
     {
          public int Id { get; set; }
          public string SenderUsername { get; set; }
          public string SenderName { get; set; }
          public string RecipientUsername { get; set; }
          public string RecipientName { get; set; }
          public string Subject { get; set; }
          public string Body { get; set; }
          public bool IsRead { get; set; }
          public DateTime? ReadAt { get; set; }
          public DateTime CreatedAt { get; set; }
     }

     public class AnnouncementResponseDto
     {
          public int Id { get; set; }
          public string Title { get; set; }
          public string Body { get; set; }
          public string AuthorUsername { get; set; }
          public string AuthorName { get; set; }
          public int? BranchId { get; set; }
          public string BranchName { get; set; }
          public bool IsActive { get; set; }
          public DateTime? PublishedAt { get; set; }
          public DateTime CreatedAt { get; set; }
     }
}
