using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class StockReportResponseDto
     {
          public string ReportType { get; set; } // "Balance" ou "Mouvement"
          public DateTime StartDate { get; set; }
          public DateTime EndDate { get; set; }
          public List<StockCategoryReportDto> Categories { get; set; }
     }

     public class StockCategoryReportDto
     {
          public string Category { get; set; }
          public List<StockItemReportDto> Items { get; set; }
     }

     public class StockItemReportDto
     {
          public string Description { get; set; }
          public int TotalStock { get; set; } // Pour Balance
          public int Acceptable { get; set; }
          public int Bon { get; set; }
          public int Excellent { get; set; }
          public int Endommage { get; set; }
          // Pour Mouvement
          public int StockDebut { get; set; }
          public int Entrees { get; set; }
          public int Sorties { get; set; }
          public int Balance { get; set; }
     }
}