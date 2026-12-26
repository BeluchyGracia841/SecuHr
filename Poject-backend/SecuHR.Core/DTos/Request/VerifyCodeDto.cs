using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class VerifyCodeDto
     {
          [Required(ErrorMessage = "L'email est requis")]
          public string Email { get; set; }

          [Required(ErrorMessage = "Le code est requis")]
          [RegularExpression(@"^\d{6}$", ErrorMessage = "Le code contient 6 chiffres")]
          public string Code { get; set; }
     }

     /// <summary>Résultat d'une invitation : le lien reste utilisable si l'email n'est pas parti.</summary>
     public class InvitationResultDto
     {
          public bool EmailSent { get; set; }
          public string InviteLink { get; set; }
     }

     public class PasswordResetResultDto
     {
          public bool EmailSent { get; set; }
          /// <summary>Renseigné seulement quand l'email n'a pas pu partir.</summary>
          public string? TemporaryPassword { get; set; }
     }
}
