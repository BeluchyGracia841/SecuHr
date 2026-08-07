using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeAssignmentDto
     {
          public int AssCode { get; set; }

          public DateTime? AssDate { get; set; }
          public string AssStatus { get; set; }

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string AssComment { get; set; }
     }
}