using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class LoginDto
     {
          [Required(ErrorMessage = "Le nom d'utilisateur est requis")]
          public string Username { get; set; }

          [Required(ErrorMessage = "Le mot de passe est requis")]
          public string Password { get; set; }
     }
}