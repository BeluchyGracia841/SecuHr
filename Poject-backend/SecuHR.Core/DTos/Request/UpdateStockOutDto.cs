using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateStockOutDto
     {
          public int StoCode { get; set; }

          public DateTime? StoDate { get; set; }

          [StringLength(60, ErrorMessage = "La description ne peut pas dépasser 60 caractères")]
          public string StoDescription { get; set; }

          public string StoReason { get; set; }

          [Range(1, int.MaxValue, ErrorMessage = "La quantité doit être supérieure à 0")]
          public int? StoQty { get; set; }

          public string ConsType { get; set; }
          public string ConsName { get; set; }

          public string StoCondition { get; set; }
          public string StoStatus { get; set; }

          [StringLength(30, ErrorMessage = "Le commentaire ne peut pas dépasser 30 caractères")]
          public string StoComment { get; set; }
     }
}