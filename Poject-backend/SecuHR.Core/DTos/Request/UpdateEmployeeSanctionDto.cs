using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeSanctionDto
     {
          public int EmpSancCode { get; set; }

          public DateTime? EmpSancDate { get; set; }
          public decimal? EmpSancValue { get; set; }

          [StringLength(60, ErrorMessage = "Le commentaire ne peut pas dépasser 60 caractères")]
          public string SancComment { get; set; }
     }
}