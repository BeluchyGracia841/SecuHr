using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateUserInvitationDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le prénom est requis")]
          [StringLength(60, ErrorMessage = "Le prénom ne peut pas dépasser 60 caractères")]
          public string FirstName { get; set; }

          [Required(ErrorMessage = "Le nom est requis")]
          [StringLength(30, ErrorMessage = "Le nom ne peut pas dépasser 30 caractères")]
          public string LastName { get; set; }

          [Required(ErrorMessage = "La fonction est requise")]
          [StringLength(100, ErrorMessage = "La fonction ne peut pas dépasser 100 caractères")]
          public string Fonction { get; set; }

          [Required(ErrorMessage = "L'email est requis")]
          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string Email { get; set; }

          [Required(ErrorMessage = "Le rôle est requis")]
          public string UserRole { get; set; } // "super_admin", "admin", "user"

          public string UserStatus { get; set; } = "actif";

          [StringLength(300, ErrorMessage = "Le message ne peut pas dépasser 300 caractères")]
          public string? Message { get; set; }
     }
}