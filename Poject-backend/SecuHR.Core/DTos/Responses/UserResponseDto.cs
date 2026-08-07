using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class UserResponseDto
     {
          public string Username { get; set; }
          public string FirstName { get; set; }
          public string LastName { get; set; }
          public string Fonction { get; set; }
          public string Email { get; set; }
          public string UserRole { get; set; }
          public string UserStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}