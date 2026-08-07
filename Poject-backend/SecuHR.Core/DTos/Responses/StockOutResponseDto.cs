using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class StockOutResponseDto
     {
          public int StoCode { get; set; }
          public DateTime StoDate { get; set; }
          public string StoCategory { get; set; }
          public string StoDescription { get; set; }
          public string StoReason { get; set; }
          public string StoSerie { get; set; }
          public int StoQty { get; set; }
          public string StoCondition { get; set; }
          public string StoStatus { get; set; }
          public string ConsType { get; set; }
          public string ConsName { get; set; }
          public string StoComment { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}