using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdatePayrollDto
     {
          [StringLength(10, ErrorMessage = "Le code ne peut pas dépasser 10 caractères")]
          public string? PyrCode { get; set; }

          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string? PyrName { get; set; }

          public DateTime? PyrStartdate { get; set; }
          public DateTime? PyrEnddate { get; set; }
          public string? PyrStatus { get; set; }

          [StringLength(10)]
          public string? PyrFrequency { get; set; }
     }
}