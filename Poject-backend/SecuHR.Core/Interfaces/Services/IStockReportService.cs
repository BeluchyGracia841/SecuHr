using SecurHR.Core.DTOs.Responses;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de génération des rapports de stock
     /// </summary>
     public interface IStockReportService
     {
          Task<StockReportResponseDto> GenerateBalanceReportAsync(DateTime? asOfDate = null);
          Task<StockReportResponseDto> GenerateMovementReportAsync(DateTime startDate, DateTime endDate);
          Task<StockReportResponseDto> GenerateCategoryReportAsync(string category, DateTime? asOfDate = null);
          Task<byte[]> ExportReportToExcelAsync(StockReportResponseDto report);
          Task<byte[]> ExportReportToPdfAsync(StockReportResponseDto report);
          Task<StockMovementSummaryDto> GetStockMovementSummaryAsync(DateTime startDate, DateTime endDate);
          Task<StockValueSummaryDto> GetStockValueSummaryAsync(DateTime? asOfDate = null);
     }

     public class StockMovementSummaryDto
     {
          public DateTime StartDate { get; set; }
          public DateTime EndDate { get; set; }
          public int TotalItems { get; set; }
          public int TotalEntries { get; set; }
          public int TotalOuts { get; set; }
          public int NetChange { get; set; }
          public Dictionary<string, int> EntriesByCategory { get; set; }
          public Dictionary<string, int> OutsByCategory { get; set; }
          public Dictionary<string, int> EntriesByReason { get; set; }
     }

     public class StockValueSummaryDto
     {
          public DateTime AsOfDate { get; set; }
          public decimal TotalValue { get; set; }
          public Dictionary<string, decimal> ValueByCategory { get; set; }
          public Dictionary<string, int> QuantityByCategory { get; set; }
          public Dictionary<string, decimal> AverageValueByCategory { get; set; }
     }
}