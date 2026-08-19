using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateBenefitDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le nom du bénéfice est requis")]
          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string BenefitName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? BenefitDescrip { get; set; }

          [StringLength(80, ErrorMessage = "L'éligibilité ne peut pas dépasser 80 caractères")]
          public string? BenefitEligibility { get; set; }
     }
}