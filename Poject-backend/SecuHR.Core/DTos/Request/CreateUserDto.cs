using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateUserDto
     {
          [Required(ErrorMessage = "Le nom d'utilisateur est requis")]
          [StringLength(8, ErrorMessage = "Le nom d'utilisateur ne peut pas dépasser 8 caractères")]
          [RegularExpression("^[a-zA-Z]+$", ErrorMessage = "Le nom d'utilisateur ne peut contenir que des lettres")]
          public string Username { get; set; }

          [Required(ErrorMessage = "Le mot de passe est requis")]
          [StringLength(20, MinimumLength = 8, ErrorMessage = "Le mot de passe doit avoir entre 8 et 20 caractères")]
          public string Passcode { get; set; }

          [Required(ErrorMessage = "Le code d'invitation est requis")]
          public int CodeInvint { get; set; }

          // Signature du lien d'invitation : le numéro seul se devine.
          [Required(ErrorMessage = "Le lien d'invitation est incomplet")]
          public string Token { get; set; }
     }
}