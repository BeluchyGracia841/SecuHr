using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateStockOutDto : BaseRequestDto
     {
          [Required(ErrorMessage = "La date est requise")]
          public DateTime StoDate { get; set; }

          [Required(ErrorMessage = "La catégorie est requise")]
          public string StoCategory { get; set; }

          [Required(ErrorMessage = "La description est requise")]
          [StringLength(60, ErrorMessage = "La description ne peut pas dépasser 60 caractères")]
          public string StoDescription { get; set; }

          [Required(ErrorMessage = "La raison est requise")]
          public string StoReason { get; set; } // Assignation, Remise, Mise au rancart

          public string? StoSerie { get; set; }

          public string? WpSerie { get; set; }
          public string? EqSerie { get; set; }
          public string? VhVin { get; set; }
          public int? MntCode { get; set; }
          public int? MatCode { get; set; }

          [Range(1, int.MaxValue, ErrorMessage = "La quantité doit être supérieure à 0")]
          public int StoQty { get; set; } = 1;

          public string? ConsType { get; set; } // Employé, Poste d'affectation, Autre
          public string? EmpCode { get; set; }
          public string? Scode { get; set; }
          public string? ConsName { get; set; }

          [Required(ErrorMessage = "La condition est requise")]
          public string StoCondition { get; set; }

          [Required(ErrorMessage = "Le statut est requis")]
          public string StoStatus { get; set; }

          [StringLength(30, ErrorMessage = "Le commentaire ne peut pas dépasser 30 caractères")]
          public string? StoComment { get; set; }
     }
}