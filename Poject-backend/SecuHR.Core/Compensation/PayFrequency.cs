using System;

namespace SecurHR.Core.Compensation
{
     /// <summary>
     /// How often a salary is paid out. The client pays either once a month or
     /// twice ("quinzaine"), and the same vocabulary is used on the salary of an
     /// employee and on a payroll run: a run only pays the employees whose
     /// salary carries its own frequency, so nobody is paid twice for a month,
     /// nor half of what they are owed.
     /// </summary>
     public static class PayFrequency
     {
          public const string Monthly = "Mensuel";
          public const string Fortnightly = "Quinzaine";

          /// <summary>
          /// How many runs of this frequency make up one month. A monthly amount
          /// is divided by it to get what a single run pays.
          /// </summary>
          public static int RunsPerMonth(string? frequency) =>
               IsFortnightly(frequency) ? 2 : 1;

          public static bool IsFortnightly(string? frequency) =>
               string.Equals(Normalize(frequency), Fortnightly, StringComparison.Ordinal);

          /// <summary>
          /// The stored spelling of a frequency. Anything unknown, empty or null
          /// reads as monthly: that is what every record created before this
          /// column existed is, and it is the safe answer, since it never splits
          /// a salary the client did not ask to split.
          /// </summary>
          public static string Normalize(string? frequency)
          {
               if (string.IsNullOrWhiteSpace(frequency))
                    return Monthly;

               var value = frequency.Trim();

               // Accent- and case-insensitive, so "quinzaine" and "QUINZAINE"
               // both land on the stored spelling.
               if (value.StartsWith("Quinz", StringComparison.OrdinalIgnoreCase))
                    return Fortnightly;

               return Monthly;
          }

          /// <summary>Whether a salary and a payroll run go together.</summary>
          public static bool Matches(string? salaryFrequency, string? payrollFrequency) =>
               Normalize(salaryFrequency) == Normalize(payrollFrequency);
     }
}
