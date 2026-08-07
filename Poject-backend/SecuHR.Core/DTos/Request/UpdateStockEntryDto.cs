using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateStockEntryDto
     {
          public int SteCode { get; set; }

          public DateTime? SteDate { get; set; }

          [StringLength(60, ErrorMessage = "La description ne peut pas dépasser 60 caractères")]
          public string SteName { get; set; }

          [Range(1, int.MaxValue, ErrorMessage = "La quantité doit être supérieure à 0")]
          public int? SteQty { get; set; }

          public string SteCondition { get; set; }
          public string SteStatus { get; set; }
     }
}