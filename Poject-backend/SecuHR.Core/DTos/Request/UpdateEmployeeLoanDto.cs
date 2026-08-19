using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeLoanDto
     {
          [Range(0, double.MaxValue, ErrorMessage = "Le montant de prélèvement doit être positif")]
          public decimal? EmpLnTlevy { get; set; }

          public string? EmpLnStatus { get; set; }
     }
}