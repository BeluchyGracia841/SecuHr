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

          public async Task<StockReportResponseDto> GenerateBalanceReportAsync(DateTime? asOfDate = null)
          {
               var date = asOfDate ?? DateTime.UtcNow;

               var report = new StockReportResponseDto
               {
                    ReportType = "Balance",
                    StartDate = date,
                    EndDate = date,
                    Categories = new List<StockCategoryReportDto>()
               };

               var categories = new[] { "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels" };

               foreach (var category in categories)
               {
                    var categoryReport = new StockCategoryReportDto
                    {
                         Category = category,
                         Items = new List<StockItemReportDto>()
                    };

                    // Récupérer les derniers statuts pour chaque article
                    var items = await _context.StatusSums
                        .Where(s => s.SmCategory == category && s.SmDate <= date)
                        .GroupBy(s => s.SmDescription)
                        .Select(g => new
                        {
                             Description = g.Key,
                             LatestEntry = g.OrderByDescending(x => x.SmDate).FirstOrDefault()
                        })
                        .ToListAsync();

                    foreach (var item in items)
                    {
                         if (item.LatestEntry != null)
                         {
                              // Récupérer toutes les conditions pour cet article
                              var conditions = await _context.StatusSums
                                  .Where(s => s.SmDescription == item.Description &&
                                             s.SmCategory == category &&
                                             s.SmDate <= date)
                                  .GroupBy(s => s.SmCondition)
                                  .Select(g => new
                                  {
                                       Condition = g.Key,
                                       Balance = g.OrderByDescending(x => x.SmDate).FirstOrDefault().SmBalance
                                  })
                                  .ToListAsync();

                              var stockItem = new StockItemReportDto
                              {
                                   Description = item.Description,
                                   TotalStock = 0,
                                   Acceptable = 0,
                                   Bon = 0,
                                   Excellent = 0,
                                   Endommage = 0
                              };

                              foreach (var cond in conditions)
                              {
                                   switch (cond.Condition)
                                   {
                                        case "Acceptable":
                                             stockItem.Acceptable = cond.Balance;
                                             break;
                                        case "Bon":
                                             stockItem.Bon = cond.Balance;
                                             break;
                                        case "Excellent":
                                             stockItem.Excellent = cond.Balance;
                                             break;
                                        case "Endommagé":
                                             stockItem.Endommage = cond.Balance;
                                             break;
                                   }
                                   stockItem.TotalStock += cond.Balance;
                              }

                              categoryReport.Items.Add(stockItem);
                         }
                    }

                    report.Categories.Add(categoryReport);
               }

               return report;
          }

          public async Task<StockReportResponseDto> GenerateMovementReportAsync(DateTime startDate, DateTime endDate)
          {
               var report = new StockReportResponseDto
               {
                    ReportType = "Mouvement",
                    StartDate = startDate,
                    EndDate = endDate,
                    Categories = new List<StockCategoryReportDto>()
               };

               var categories = new[] { "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels" };

               foreach (var category in categories)
               {
                    var categoryReport = new StockCategoryReportDto
                    {
                         Category = category,
                         Items = new List<StockItemReportDto>()
                    };

                    // Récupérer les mouvements pour chaque article
                    var movements = await _context.StockLogs
                        .Where(s => s.StkCategory == category &&
                                   s.StkDate >= startDate &&
                                   s.StkDate <= endDate)
                        .GroupBy(s => s.StkDescription)
                        .Select(g => new
                        {
                             Description = g.Key,
                             StockDebut = g.OrderBy(x => x.StkDate).FirstOrDefault().StkInit,
                             Entrees = g.Sum(x => x.StkIn),
                             Sorties = g.Sum(x => x.StkOut),
                             Balance = g.OrderByDescending(x => x.StkDate).FirstOrDefault().StkBal
                        })
                        .ToListAsync();

                    foreach (var movement in movements)
                    {
                         categoryReport.Items.Add(new StockItemReportDto
                         {
                              Description = movement.Description,
                              StockDebut = movement.StockDebut,
                              Entrees = movement.Entrees,
                              Sorties = movement.Sorties,
                              Balance = movement.Balance
                         });
                    }

                    report.Categories.Add(categoryReport);
               }

               return report;
          }

          public async Task<StockReportResponseDto> GenerateCategoryReportAsync(string category, DateTime? asOfDate = null)
          {
               var date = asOfDate ?? DateTime.UtcNow;

               var report = new StockReportResponseDto
               {
                    ReportType = "Balance",
                    StartDate = date,
                    EndDate = date,
                    Categories = new List<StockCategoryReportDto>()
               };

               var categoryReport = new StockCategoryReportDto
               {
                    Category = category,
                    Items = new List<StockItemReportDto>()
               };

               // Récupérer les articles par catégorie
               var items = await _context.StatusSums
                   .Where(s => s.SmCategory == category && s.SmDate <= date)
                   .GroupBy(s => s.SmDescription)
                   .Select(g => new
                   {
                        Description = g.Key,
                        LatestEntry = g.OrderByDescending(x => x.SmDate).FirstOrDefault()
                   })
                   .ToListAsync();

               foreach (var item in items)
               {
                    if (item.LatestEntry != null)
                    {
                         var conditions = await _context.StatusSums
                             .Where(s => s.SmDescription == item.Description &&
                                        s.SmCategory == category &&
                                        s.SmDate <= date)
                             .GroupBy(s => s.SmCondition)
                             .Select(g => new
                             {
                                  Condition = g.Key,
                                  Balance = g.OrderByDescending(x => x.SmDate).FirstOrDefault().SmBalance
                             })
                             .ToListAsync();

                         var stockItem = new StockItemReportDto
                         {
                              Description = item.Description,
                              TotalStock = 0,
                              Acceptable = 0,
                              Bon = 0,
                              Excellent = 0,
                              Endommage = 0
                         };

                         foreach (var cond in conditions)
                         {
                              switch (cond.Condition)
                              {
                                   case "Acceptable":
                                        stockItem.Acceptable = cond.Balance;
                                        break;
                                   case "Bon":
                                        stockItem.Bon = cond.Balance;
                                        break;
                                   case "Excellent":
                                        stockItem.Excellent = cond.Balance;
                                        break;
                                   case "Endommagé":
                                        stockItem.Endommage = cond.Balance;
                                        break;
                              }
                              stockItem.TotalStock += cond.Balance;
                         }

                         categoryReport.Items.Add(stockItem);
                    }
               }

               report.Categories.Add(categoryReport);

               return report;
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

               return Encoding.UTF8.GetBytes(csv.ToString());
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
                        .SumAsync(s => s.SmBalance);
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