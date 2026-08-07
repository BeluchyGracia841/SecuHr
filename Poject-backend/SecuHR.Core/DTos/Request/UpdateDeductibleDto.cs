using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateDeductibleDto
     {
          public int DeductCode { get; set; }

          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string DeductName { get; set; }

          [StringLength(8, ErrorMessage = "L'abréviation ne peut pas dépasser 8 caractères")]
          public string DeductAbrev { get; set; }

          [StringLength(80, ErrorMessage = "Le commentaire ne peut pas dépasser 80 caractères")]
          public string DeductComment { get; set; }

          public string AppParameter { get; set; }
     }
}