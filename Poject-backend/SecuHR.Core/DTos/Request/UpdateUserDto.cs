using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateUserDto
     {
          public string? Username { get; set; }

          [StringLength(100, ErrorMessage = "La fonction ne peut pas dépasser 100 caractères")]
          public string? Fonction { get; set; }

          public string? UserRole { get; set; }
          public string? UserStatus { get; set; }
     }
}