using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreatePayrollDto : BaseRequestDto
     {
          // Attribué par le serveur (aaaa.mm.ii) ; une valeur envoyée est ignorée.
          public string? PyrCode { get; set; }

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