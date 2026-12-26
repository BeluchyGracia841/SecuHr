using System;
using System.Collections.Generic;
using System.Linq;
using SecurHR.Core.Models;

namespace SecurHR.Core.Compensation
{
     /// <summary>Calcul des heures travaillées d'une semaine à partir des horaires.</summary>
     public static class WorktimeRules
     {
          public static readonly string[] Remarks = ["AMO", "DSO", "OFO", "TJO"];

          /// <summary>La semaine va du dimanche au samedi (cadre : « 1 mars 2026 - 7 mars 2026 »).</summary>
          public static DateTime WeekStart(DateTime date) => date.Date.AddDays(-(int)date.DayOfWeek);

          /// <summary>
          /// Heures d'une journée. Un service de nuit finit le lendemain (18 h - 6 h) :
          /// la différence est négative et il faut ajouter 24 h. Une absence motivée
          /// (AMO) ou un off d'office (OFO) ne compte pas d'heures.
          /// </summary>
          public static decimal HoursOf(EmployeeSchedule s)
          {
               if (s.SchedRemark is "AMO" or "OFO" or "Off") return 0;
               var hours = (decimal)(s.EndTime - s.StartTime).TotalHours;
               return hours < 0 ? hours + 24 : hours;
          }

          public record Result(decimal Regular, int Workdays, Dictionary<string, decimal> Overtime);

          public static Result Compute(IReadOnlyCollection<EmployeeSchedule> week, IEnumerable<Overtime> types)
          {
               var total = week.Sum(HoursOf);
               var remaining = total;
               var overtime = new Dictionary<string, decimal>();

               // Les règles journalières d'abord, puis les hebdomadaires sur ce qui
               // reste : une même heure n'est jamais comptée deux fois.
               foreach (var type in types.OrderBy(t => IsWeekly(t) ? 1 : 0).ThenBy(t => t.OtAbrev))
               {
                    var covered = week.Where(s => Covers(type, s.SchedName)).ToList();
                    if (covered.Count == 0) continue;

                    var hours = IsWeekly(type)
                         ? covered.Sum(HoursOf) - overtime.Values.Sum() - type.OtAppTime
                         : covered.GroupBy(s => s.SchedDate.Date)
                              .Sum(day => Math.Max(0, day.Sum(HoursOf) - type.OtAppTime));

                    hours = Math.Min(Math.Max(0, hours), remaining);
                    if (hours <= 0) continue;

                    overtime[type.OtAbrev] = Math.Round(hours, 2);
                    remaining -= hours;
               }

               var workdays = week.Where(s => HoursOf(s) > 0).Select(s => s.SchedDate.Date).Distinct().Count();
               return new Result(Math.Round(remaining, 2), workdays, overtime);
          }

          private static bool IsWeekly(Overtime type) =>
               (type.OtFreq ?? "").Contains("semaine", StringComparison.OrdinalIgnoreCase);

          private static bool Covers(Overtime type, string schedName)
          {
               var names = (type.ScheduleName ?? "").Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
               return names.Length == 0 || names.Contains(schedName, StringComparer.OrdinalIgnoreCase);
          }
     }
}
