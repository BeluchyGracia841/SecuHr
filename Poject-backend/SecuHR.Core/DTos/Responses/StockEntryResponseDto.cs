using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class StockEntryResponseDto
     {
          public int SteCode { get; set; }
          public DateTime SteDate { get; set; }
          public string SteCategory { get; set; }
          public string SteName { get; set; }
          public string SteSerie { get; set; }
          public string SteCondition { get; set; }
          public int SteQty { get; set; }
          public string SteStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}