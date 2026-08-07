using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateMaterialDto
     {
          public int MatCode { get; set; }

          [StringLength(50, ErrorMessage = "Le type ne peut pas dépasser 50 caractères")]
          public string MatType { get; set; }

          [StringLength(20, ErrorMessage = "L'emballage ne peut pas dépasser 20 caractères")]
          public string MatPackage { get; set; }

          public string MatCondition { get; set; }
          public string MatStatus { get; set; }
     }
}