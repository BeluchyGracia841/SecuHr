using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreatePayrollDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code de paie est requis")]
          [StringLength(10, ErrorMessage = "Le code ne peut pas dépasser 10 caractères")]
          [RegularExpression(@"^\d{4}\.\d{2}\.\d{2}$", ErrorMessage = "Format invalide. Utilisez YYYY.MM.DD")]
          public string PyrCode { get; set; }

          [Required(ErrorMessage = "Le nom de la paie est requis")]
          [StringLength(20, ErrorMessage = "Le nom ne peut pas dépasser 20 caractères")]
          public string PyrName { get; set; }

          [Required(ErrorMessage = "La date de début est requise")]
          public DateTime PyrStartdate { get; set; }

          [Required(ErrorMessage = "La date de fin est requise")]
          public DateTime PyrEnddate { get; set; }

          public string PyrStatus { get; set; } = "En cours";

          // Which employees the run pays: those whose salary carries the same
          // frequency. Left out, it is the monthly run.
          [StringLength(10)]
          public string? PyrFrequency { get; set; } // "Mensuel", "Quinzaine"
     }
}