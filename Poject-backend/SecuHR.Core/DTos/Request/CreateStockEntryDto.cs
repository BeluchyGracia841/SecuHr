using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateStockEntryDto : BaseRequestDto
     {
          [Required(ErrorMessage = "La date est requise")]
          public DateTime SteDate { get; set; }

          [Required(ErrorMessage = "La catégorie est requise")]
          public string SteCategory { get; set; } // Arme à feu, Munition, etc.

          [Required(ErrorMessage = "La description est requise")]
          [StringLength(60, ErrorMessage = "La description ne peut pas dépasser 60 caractères")]
          public string SteName { get; set; }

          public string? SteSerie { get; set; }

          public string? WpSerie { get; set; }
          public string? EqSerie { get; set; }
          public string? VhVin { get; set; }
          public int? MntCode { get; set; }
          public int? MatCode { get; set; }

          [Range(1, int.MaxValue, ErrorMessage = "La quantité doit être supérieure à 0")]
          public int SteQty { get; set; } = 1;

          [Required(ErrorMessage = "La condition est requise")]
          public string SteCondition { get; set; }

          public string SteStatus { get; set; } = "En stock";
     }
}