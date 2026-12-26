using Microsoft.EntityFrameworkCore;
using SecurHR.Core.Models;

namespace SecurHR.Data
{
     /// <summary>
     /// Tient status_log, status_sum, stock_log et assignment_log à jour à chaque
     /// entrée ou sortie de stock, quel que soit l'écran qui l'enregistre. Chaque
     /// mouvement est une ligne : les rapports font des sommes entre deux dates.
     /// </summary>
     public static class StockLedger
     {
          private record Movement(
               DateTime Date, string Category, string Description, string? Serie, string Condition,
               string Status, string? OutReason, int In, int Out, int? BranchId, int? MntCode, int? MatCode);

          public static async Task RecordAsync(SecurHRDbContext db, CancellationToken ct)
          {
               var entries = db.ChangeTracker.Entries<StockEntry>()
                    .Where(e => e.State is EntityState.Added or EntityState.Modified).ToList();
               var outs = db.ChangeTracker.Entries<StockOut>()
                    .Where(e => e.State is EntityState.Added or EntityState.Modified).ToList();
               if (entries.Count == 0 && outs.Count == 0) return;

               var movements = new List<Movement>();

               foreach (var e in entries)
               {
                    var x = e.Entity;
                    var delta = x.SteQty - (e.State == EntityState.Added ? 0 : e.OriginalValues.GetValue<int>(nameof(x.SteQty)));
                    if (delta != 0)
                         movements.Add(new(x.SteDate, x.SteCategory, x.SteName, x.SteSerie, x.SteCondition, "En stock", null,
                              Math.Max(delta, 0), Math.Max(-delta, 0), x.BranchId, x.MntCode, x.MatCode));
               }

               foreach (var e in outs)
               {
                    var x = e.Entity;
                    var delta = x.StoQty - (e.State == EntityState.Added ? 0 : e.OriginalValues.GetValue<int>(nameof(x.StoQty)));
                    if (delta == 0) continue;

                    // Une remise ramène l'article en stock ; les autres motifs l'en sortent.
                    var leaving = x.StoReason == "Remise" ? -delta : delta;
                    movements.Add(new(x.StoDate, x.StoCategory, x.StoDescription, x.StoSerie, x.StoCondition,
                         x.StoReason == "Remise" ? "En stock" : x.StoReason, x.StoReason,
                         Math.Max(-leaving, 0), Math.Max(leaving, 0), x.BranchId, x.MntCode, x.MatCode));

                    if (e.State == EntityState.Added && x.StoReason is "Assignation" or "Remise")
                         db.AssignmentLogs.Add(new AssignmentLog
                         {
                              StockOut = x, AlDate = x.StoDate, EmpCode = x.EmpCode, Scode = x.Scode,
                              ConsType = x.ConsType, ConsName = x.ConsName, AlCategory = x.StoCategory,
                              AlDescription = x.StoDescription, AlReason = x.StoReason, AlSerie = x.StoSerie,
                              AssQty = x.StoQty, AlActualStock = x.StoReason == "Remise" ? 0 : x.StoQty,
                              AlCondition = x.StoCondition, AlStatus = x.StoReason, AlComment = x.StoComment
                         });
               }

               var stock = new Dictionary<string, int>();
               var byCondition = new Dictionary<string, int>();

               foreach (var m in movements)
               {
                    var item = $"{m.BranchId}|{m.Category}|{m.Description}";
                    var line = $"{item}|{m.Condition}";

                    if (!stock.TryGetValue(item, out var before))
                         before = await db.StockLogs.IgnoreQueryFilters()
                              .Where(l => l.BranchId == m.BranchId && l.StkCategory == m.Category && l.StkDescription == m.Description)
                              .SumAsync(l => l.StkIn - l.StkOut, ct);
                    if (!byCondition.TryGetValue(line, out var beforeCondition))
                         beforeCondition = await db.StatusSums.IgnoreQueryFilters()
                              .Where(l => l.StatusLog.BranchId == m.BranchId && l.SmCategory == m.Category &&
                                          l.SmDescription == m.Description && l.SmCondition == m.Condition)
                              .SumAsync(l => l.SmIn - l.SmOut, ct);

                    stock[item] = before + m.In - m.Out;
                    byCondition[line] = beforeCondition + m.In - m.Out;

                    var (wp, eq, vh) = SerieColumns(m.Category, m.Serie);
                    db.StockLogs.Add(new StockLog
                    {
                         StkDate = m.Date, StkCategory = m.Category, StkDescription = m.Description,
                         WpSerie = wp, EqSerie = eq, VhVin = vh, MntCode = m.MntCode, MatCode = m.MatCode,
                         StkInit = before, StkIn = m.In, StkOut = m.Out, StkOutCategorie = m.OutReason,
                         StkBal = stock[item], BranchId = m.BranchId
                    });
                    AddStatus(db, m, beforeCondition);
               }
          }

          /// <summary>Changement d'état : l'article quitte une colonne du rapport pour une autre.</summary>
          public static async Task ChangeConditionAsync(SecurHRDbContext db, string category, string description,
               string? serie, string from, string to, int quantity, int? branchId, int? mntCode, int? matCode, string status)
          {
               async Task<int> Balance(string condition) => await db.StatusSums.IgnoreQueryFilters()
                    .Where(l => l.StatusLog.BranchId == branchId && l.SmCategory == category &&
                                l.SmDescription == description && l.SmCondition == condition)
                    .SumAsync(l => l.SmIn - l.SmOut);

               // Un article assigné n'est pas en stock : on trace son état sans toucher aux soldes.
               var moved = status == "En stock" ? quantity : 0;
               var now = DateTime.UtcNow;
               if (moved > 0)
                    AddStatus(db, new(now, category, description, serie, from, status, null, 0, moved, branchId, mntCode, matCode),
                         await Balance(from), "Changement d'état");
               AddStatus(db, new(now, category, description, serie, to, status, null, moved, 0, branchId, mntCode, matCode),
                    await Balance(to), "Changement d'état");
          }

          private static void AddStatus(SecurHRDbContext db, Movement m, int before, string? comment = null)
          {
               var (wp, eq, vh) = SerieColumns(m.Category, m.Serie);
               var log = new StatusLog
               {
                    SlDate = m.Date, SlCategory = m.Category, SlDescription = m.Description, SlSerie = m.Serie,
                    WpSerie = wp, EqSerie = eq, VhVin = vh, MntCode = m.MntCode, MatCode = m.MatCode,
                    StlQty = Math.Max(m.In, m.Out), SlStatus = m.Status, SlCondition = m.Condition,
                    SlComment = comment, BranchId = m.BranchId
               };
               db.StatusSums.Add(new StatusSum
               {
                    StatusLog = log, SmDescription = m.Description, SmCategory = m.Category, SmCondition = m.Condition,
                    SmDate = m.Date, SmInitial = before, SmIn = m.In, SmOut = m.Out, SmBalance = before + m.In - m.Out
               });
          }

          private static (string? Weapon, string? Equipment, string? Vehicle) SerieColumns(string category, string? serie) =>
               string.IsNullOrEmpty(serie) ? (null, null, null) : category switch
               {
                    "Arme à feu" => (serie, null, null),
                    "Équipement" => (null, serie, null),
                    "Véhicule" => (null, null, serie),
                    _ => (null, null, null)
               };
     }
}
