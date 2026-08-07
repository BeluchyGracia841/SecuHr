using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateBranchDto
     {
          [Required(ErrorMessage = "Le nom de la branche est requis")]
          [StringLength(80, ErrorMessage = "Le nom ne peut pas dépasser 80 caractères")]
          public string BranchName { get; set; }

          [Required(ErrorMessage = "L'adresse est requise")]
          [StringLength(120, ErrorMessage = "L'adresse ne peut pas dépasser 120 caractères")]
          public string BranchAddress { get; set; }

          [Required(ErrorMessage = "Le téléphone est requis")]
          [StringLength(15, ErrorMessage = "Le téléphone ne peut pas dépasser 15 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string BranchPhone1 { get; set; }

          [StringLength(15, ErrorMessage = "Le téléphone ne peut pas dépasser 15 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string? BranchPhone2 { get; set; }

          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string? BranchEmail { get; set; }

          [StringLength(30, ErrorMessage = "Le site ne peut pas dépasser 30 caractères")]
          public string? BranchSite { get; set; }

          [Required(ErrorMessage = "Le nom du manager est requis")]
          [StringLength(80, ErrorMessage = "Le nom du manager ne peut pas dépasser 80 caractères")]
          public string BranchManager { get; set; }

          [Required(ErrorMessage = "Le type est requis")]
          public string BranchType { get; set; } // "Siège Social" ou "Sous-bureau"

          public string BranchStatus { get; set; } = "Actif";

          public string? BranchLogo { get; set; }
     }
}