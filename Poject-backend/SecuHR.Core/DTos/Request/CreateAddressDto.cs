using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateAddressDto
     {
          [StringLength(20, ErrorMessage = "Le numéro ne peut pas dépasser 20 caractères")]
          public string? Number { get; set; }

          [Required(ErrorMessage = "La rue est requise")]
          [StringLength(80, ErrorMessage = "La rue ne peut pas dépasser 80 caractères")]
          public string Street1 { get; set; }

          [StringLength(80, ErrorMessage = "La rue 2 ne peut pas dépasser 80 caractères")]
          public string? Street2 { get; set; }

          [Required(ErrorMessage = "La ville est requise")]
          [StringLength(40, ErrorMessage = "La ville ne peut pas dépasser 40 caractères")]
          public string City { get; set; }

          [Required(ErrorMessage = "L'état est requis")]
          [StringLength(16, ErrorMessage = "L'état ne peut pas dépasser 16 caractères")]
          public string State { get; set; }

          [Required(ErrorMessage = "Le pays est requis")]
          [StringLength(50, ErrorMessage = "Le pays ne peut pas dépasser 50 caractères")]
          public string Country { get; set; }

          public string? Category { get; set; }
     }
}