using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class ResetPasswordDto
     {
          [Required(ErrorMessage = "L'email est requis")]
          public string Email { get; set; }

          [Required(ErrorMessage = "Le nouveau mot de passe est requis")]
          [StringLength(20, MinimumLength = 8, ErrorMessage = "Le mot de passe doit avoir entre 8 et 20 caractères")]
          public string NewPassword { get; set; }

          [Required(ErrorMessage = "La confirmation du mot de passe est requise")]
          [Compare("NewPassword", ErrorMessage = "Les mots de passe ne correspondent pas")]
          public string ConfirmPassword { get; set; }

          [Required(ErrorMessage = "Le code de réinitialisation est requis")]
          public string ResetCode { get; set; }
     }
}