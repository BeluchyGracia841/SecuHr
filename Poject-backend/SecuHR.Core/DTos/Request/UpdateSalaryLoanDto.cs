using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateSalaryLoanDto
     {
          public int SlCode { get; set; }

          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string SlName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string SlDescrip { get; set; }

          [StringLength(80, ErrorMessage = "L'éligibilité ne peut pas dépasser 80 caractères")]
          public string SlEligibility { get; set; }
     }
}