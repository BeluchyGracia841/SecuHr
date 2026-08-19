using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateDeductibleDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le nom du déductible est requis")]
          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string DeductName { get; set; }

          [Required(ErrorMessage = "L'abréviation est requise")]
          [StringLength(8, ErrorMessage = "L'abréviation ne peut pas dépasser 8 caractères")]
          public string DeductAbrev { get; set; }

          [Required(ErrorMessage = "Le type est requis")]
          public string DeductType { get; set; } // "Taxes", "Assurance", "Pension"

          [Required(ErrorMessage = "Le porteur est requis")]
          public string DeductBearer { get; set; } // "Employeur" ou "Employé"

          [StringLength(80, ErrorMessage = "Le commentaire ne peut pas dépasser 80 caractères")]
          public string? DeductComment { get; set; }

          public string AppParameter { get; set; } // "Un seul à la fois" ou "Tous les paramètres"

          public List<CreateFormulaDto> Formulas { get; set; }
     }
}