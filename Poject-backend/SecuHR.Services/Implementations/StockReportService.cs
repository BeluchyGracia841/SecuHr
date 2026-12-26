using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class StockReportService : IStockReportService
     {
          private readonly SecurHRDbContext _context;
          private readonly IMapper _mapper;

          public StockReportService(SecurHRDbContext context, IMapper mapper)
          {
               _context = context;
               _mapper = mapper;
          }

          private static readonly string[] AllCategories = ["Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels"];

          public Task<StockReportResponseDto> GenerateBalanceReportAsync(DateTime? asOfDate = null) =>
               BalanceAsync(AllCategories, asOfDate);

          public Task<StockReportResponseDto> GenerateCategoryReportAsync(string category, DateTime? asOfDate = null) =>
               BalanceAsync([category], asOfDate);

          // Une date sans heure vaut pour toute la journée.
          private static DateTime EndOf(DateTime date) => date.TimeOfDay == TimeSpan.Zero ? date.AddDays(1).AddTicks(-1) : date;

          private async Task<StockReportResponseDto> BalanceAsync(string[] categories, DateTime? asOfDate)
          {
               var date = EndOf(asOfDate ?? DateTime.UtcNow);
               var lines = await _context.StatusSums
                    .Where(s => categories.Contains(s.SmCategory) && s.SmDate <= date)
                    .GroupBy(s => new { s.SmCategory, s.SmDescription, s.SmCondition })
                    .Select(g => new { g.Key.SmCategory, g.Key.SmDescription, g.Key.SmCondition, Quantity = g.Sum(x => x.SmIn - x.SmOut) })
                    .ToListAsync();

               return new StockReportResponseDto
               {
                    ReportType = "Balance",
                    StartDate = date,
                    EndDate = date,
                    Categories = categories.Select(category => new StockCategoryReportDto
                    {
                         Category = category,
                         Items = lines.Where(l => l.SmCategory == category).GroupBy(l => l.SmDescription).OrderBy(g => g.Key)
                              .Select(g =>
                              {
                                   int Of(string condition) => g.Where(x => x.SmCondition == condition).Sum(x => x.Quantity);
                                   return new StockItemReportDto
                                   {
                                        Description = g.Key,
                                        TotalStock = g.Sum(x => x.Quantity),
                                        Acceptable = Of("Acceptable"),
                                        Bon = Of("Bon"),
                                        Excellent = Of("Excellent"),
                                        Endommage = Of("Endommagé")
                                   };
                              }).ToList()
                    }).ToList()
               };
          }

          public async Task<StockReportResponseDto> GenerateMovementReportAsync(DateTime startDate, DateTime endDate)
          {
               var end = EndOf(endDate);
               var lines = await _context.StockLogs
                    .Where(s => s.StkDate <= end)
                    .GroupBy(s => new { s.StkCategory, s.StkDescription })
                    .Select(g => new
                    {
                         g.Key.StkCategory,
                         g.Key.StkDescription,
                         Before = g.Sum(x => x.StkDate < startDate ? x.StkIn - x.StkOut : 0),
                         In = g.Sum(x => x.StkDate >= startDate ? x.StkIn : 0),
                         Out = g.Sum(x => x.StkDate >= startDate ? x.StkOut : 0)
                    }).ToListAsync();

               return new StockReportResponseDto
               {
                    ReportType = "Mouvement",
                    StartDate = startDate,
                    EndDate = end,
                    Categories = AllCategories.Select(category => new StockCategoryReportDto
                    {
                         Category = category,
                         Items = lines.Where(l => l.StkCategory == category).OrderBy(l => l.StkDescription)
                              .Select(l => new StockItemReportDto
                              {
                                   Description = l.StkDescription,
                                   StockDebut = l.Before,
                                   Entrees = l.In,
                                   Sorties = l.Out,
                                   Balance = l.Before + l.In - l.Out
                              }).ToList()
                    }).ToList()
               };
          }

          public async Task<byte[]> ExportReportToExcelAsync(StockReportResponseDto report)
          {
               // Cette méthode génère un fichier Excel
               // Pour simplifier, nous allons générer un CSV
               var csv = new StringBuilder();
               csv.AppendLine($"Rapport de {report.ReportType}");
               csv.AppendLine($"Période: {report.StartDate:dd/MM/yyyy} - {report.EndDate:dd/MM/yyyy}");
               csv.AppendLine();

               foreach (var category in report.Categories)
               {
                    csv.AppendLine($"Catégorie: {category.Category}");
                    csv.AppendLine();

                    // En-têtes
                    if (report.ReportType == "Balance")
                    {
                         csv.AppendLine("Article;Total Stock;Acceptable;Bon;Excellent;Endommagé");
                    }
                    else
                    {
                         csv.AppendLine("Article;Stock Début;Entrées;Sorties;Balance");
                    }

                    // Données
                    foreach (var item in category.Items)
                    {
                         if (report.ReportType == "Balance")
                         {
                              csv.AppendLine($"{item.Description};{item.TotalStock};{item.Acceptable};{item.Bon};{item.Excellent};{item.Endommage}");
                         }
                         else
                         {
                              csv.AppendLine($"{item.Description};{item.StockDebut};{item.Entrees};{item.Sorties};{item.Balance}");
                         }
                    }

                    csv.AppendLine();
               }

               // Sans BOM, Excel affiche mal les accents.
               return [.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(csv.ToString())];
          }

          public async Task<byte[]> ExportReportToPdfAsync(StockReportResponseDto report)
          {
               // Cette méthode génère un fichier PDF
               // Pour simplifier, nous utilisons la même approche que pour Excel
               return await ExportReportToExcelAsync(report);
          }

          public async Task<StockMovementSummaryDto> GetStockMovementSummaryAsync(DateTime startDate, DateTime endDate)
          {
               var summary = new StockMovementSummaryDto
               {
                    StartDate = startDate,
                    EndDate = endDate,
                    EntriesByCategory = new Dictionary<string, int>(),
                    OutsByCategory = new Dictionary<string, int>(),
                    EntriesByReason = new Dictionary<string, int>()
               };

               // Total des entrées
               var totalEntries = await _context.StockLogs
                   .Where(s => s.StkDate >= startDate && s.StkDate <= endDate)
                   .SumAsync(s => s.StkIn);
               summary.TotalEntries = totalEntries;

               // Total des sorties
               var totalOuts = await _context.StockLogs
                   .Where(s => s.StkDate >= startDate && s.StkDate <= endDate)
                   .SumAsync(s => s.StkOut);
               summary.TotalOuts = totalOuts;

               summary.NetChange = totalEntries - totalOuts;
               summary.TotalItems = await _context.StockLogs
                   .Where(s => s.StkDate >= startDate && s.StkDate <= endDate)
                   .Select(s => s.StkDescription)
                   .Distinct()
                   .CountAsync();

               // Entrées par catégorie
               var entriesByCategory = await _context.StockLogs
                   .Where(s => s.StkDate >= startDate && s.StkDate <= endDate)
                   .GroupBy(s => s.StkCategory)
                   .Select(g => new { Category = g.Key, Count = g.Sum(x => x.StkIn) })
                   .ToListAsync();

               foreach (var item in entriesByCategory)
               {
                    summary.EntriesByCategory[item.Category] = item.Count;
               }

               // Sorties par catégorie
               var outsByCategory = await _context.StockLogs
                   .Where(s => s.StkDate >= startDate && s.StkDate <= endDate)
                   .GroupBy(s => s.StkCategory)
                   .Select(g => new { Category = g.Key, Count = g.Sum(x => x.StkOut) })
                   .ToListAsync();

               foreach (var item in outsByCategory)
               {
                    summary.OutsByCategory[item.Category] = item.Count;
               }

               // Sorties par raison
               var outsByReason = await _context.StockOuts
                   .Where(s => s.StoDate >= startDate && s.StoDate <= endDate)
                   .GroupBy(s => s.StoReason)
                   .Select(g => new { Reason = g.Key, Count = g.Count() })
                   .ToListAsync();

               foreach (var item in outsByReason)
               {
                    summary.EntriesByReason[item.Reason] = item.Count;
               }

               return summary;
          }

          public async Task<StockValueSummaryDto> GetStockValueSummaryAsync(DateTime? asOfDate = null)
          {
               var date = asOfDate ?? DateTime.UtcNow;

               var summary = new StockValueSummaryDto
               {
                    AsOfDate = date,
                    ValueByCategory = new Dictionary<string, decimal>(),
                    QuantityByCategory = new Dictionary<string, int>(),
                    AverageValueByCategory = new Dictionary<string, decimal>()
               };

               var categories = new[] { "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels" };

               foreach (var category in categories)
               {
                    // Compter les articles par catégorie
                    var quantity = await _context.StatusSums
                        .Where(s => s.SmCategory == category && s.SmDate <= date)
                        .SumAsync(s => s.SmIn - s.SmOut);
                    summary.QuantityByCategory[category] = quantity;

                    // Estimer la valeur (pour simplifier, on utilise des valeurs moyennes par défaut)
                    decimal avgValue = 0;
                    switch (category)
                    {
                         case "Arme à feu":
                              avgValue = 500; // Valeur moyenne estimée
                              break;
                         case "Munition":
                              avgValue = 50;
                              break;
                         case "Équipement":
                              avgValue = 200;
                              break;
                         case "Véhicule":
                              avgValue = 10000;
                              break;
                         case "Autres matériels":
                              avgValue = 100;
                              break;
                    }

                    summary.ValueByCategory[category] = quantity * avgValue;
                    summary.AverageValueByCategory[category] = avgValue;
               }

               summary.TotalValue = summary.ValueByCategory.Values.Sum();

               return summary;
          }
     }
}