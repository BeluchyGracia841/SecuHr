using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateFunctionDto
     {
          [Required(ErrorMessage = "Le nom de la fonction est requis")]
          [StringLength(80, ErrorMessage = "Le nom ne peut pas dépasser 80 caractères")]
          public string FuncName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? FuncDescrip { get; set; }
     }
}