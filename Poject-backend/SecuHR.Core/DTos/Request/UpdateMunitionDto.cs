using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateMunitionDto
     {
          public int MntCode { get; set; }

          [StringLength(20, ErrorMessage = "Le calibre ne peut pas dépasser 20 caractères")]
          public string MntCaliber { get; set; }

          [StringLength(20, ErrorMessage = "L'emballage ne peut pas dépasser 20 caractères")]
          public string MntPackage { get; set; }

          public string MntCondition { get; set; }
          public string MntStatus { get; set; }
     }
}