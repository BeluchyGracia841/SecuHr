using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateUserDto
     {
          [Required(ErrorMessage = "Le nom d'utilisateur est requis")]
          [StringLength(8, ErrorMessage = "Le nom d'utilisateur ne peut pas dépasser 8 caractères")]
          [RegularExpression("^[a-zA-Z0-9]*$", ErrorMessage = "Le nom d'utilisateur ne peut contenir que des lettres et des chiffres")]
          public string Username { get; set; }

          [Required(ErrorMessage = "Le mot de passe est requis")]
          [StringLength(255, MinimumLength = 8, ErrorMessage = "Le mot de passe doit avoir entre 8 et 255 caractères")]
          public string Passcode { get; set; }

          [Required(ErrorMessage = "Le code d'invitation est requis")]
          public int CodeInvint { get; set; }
     }
}