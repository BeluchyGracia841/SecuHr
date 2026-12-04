using System;
using System.Collections.Generic;
using System.Linq;
using SecurHR.Core.Models;

namespace SecurHR.Core.Compensation
{
     /// <summary>
     /// Turns a deduction and its formulas into an amount withheld from a
     /// salary. A deduction is a scale defined once (ONA at a flat rate, income
     /// tax as brackets); the formulas say which slice of salary each line
     /// covers and what it takes, either a percentage or a fixed amount.
     ///
     /// Both the payroll run and the "what would this cost" endpoint read the
     /// scale through here, so a figure shown before a payroll is the figure the
     /// payroll writes.
     /// </summary>
     public static class DeductionScale
     {
          /// <summary>Formulas are tried in turn and the first match wins.</summary>
          public const string OneAtATime = "Un seul à la fois";

          /// <summary>Every matching formula is added up.</summary>
          public const string AllOfThem = "Tous les paramètres";

          /// <summary>
          /// Whether the employee bears the deduction, in which case it is
          /// withheld from their pay; otherwise the employer pays it and the
          /// payslip is untouched. The comparison ignores case and the accent,
          /// since "Employé" and "Employe" both occur in the data.
          /// </summary>
          public static bool BorneByEmployee(string? bearer)
          {
               if (string.IsNullOrWhiteSpace(bearer)) return false;
               return bearer.Trim().StartsWith("Employ", StringComparison.OrdinalIgnoreCase) &&
                      !bearer.Trim().StartsWith("Employeur", StringComparison.OrdinalIgnoreCase);
          }

          /// <summary>
          /// What the deduction takes out of <paramref name="salary"/>. Returns 0
          /// when it has no formula, so a scale that was created but never filled
          /// in costs the employee nothing.
          /// </summary>
          public static decimal AmountFor(Deductible deductible, decimal salary)
          {
               if (deductible?.Formulas == null || deductible.Formulas.Count == 0)
                    return 0;

               return AmountFor(deductible.Formulas, deductible.AppParameter, salary);
          }

          public static decimal AmountFor(
               IEnumerable<Formula> formulas,
               string? appParameter,
               decimal salary)
          {
               var applicable = formulas
                   .Where(formula => Covers(formula, salary))
                   .ToList();

               if (applicable.Count == 0)
                    return 0;

               // Brackets are the usual case and must not be added together: an
               // income tax table where salary falls in the third bracket owes
               // that bracket, not the first three. Only an explicit "Tous les
               // paramètres" adds them up.
               if (!IsAllOfThem(appParameter))
                    return ValueOf(applicable[0], salary);

               return applicable.Sum(formula => ValueOf(formula, salary));
          }

          public static bool IsAllOfThem(string? appParameter) =>
               !string.IsNullOrWhiteSpace(appParameter) &&
               appParameter.Trim().StartsWith("Tous", StringComparison.OrdinalIgnoreCase);

          /// <summary>Whether a salary falls in the slice this formula covers.</summary>
          public static bool Covers(Formula formula, decimal salary)
          {
               switch ((formula.Parameter ?? string.Empty).Trim().ToLowerInvariant())
               {
                    case "tout":
                         return true;
                    case "inférieur ou égal à":
                    case "inferieur ou egal a":
                         return salary <= formula.ParamValue1;
                    case "supérieur ou égal à":
                    case "superieur ou egal a":
                         return salary >= formula.ParamValue1;
                    case "compris entre":
                         return salary >= formula.ParamValue1 &&
                                salary <= (formula.ParamValue2 ?? decimal.MaxValue);
                    default:
                         return false;
               }
          }

          /// <summary>
          /// A percentage of the salary, or a fixed amount. A formula carrying
          /// both takes the percentage and adds the amount, which is how a
          /// bracket "x% above a floor, plus a flat part" is written.
          /// </summary>
          public static decimal ValueOf(Formula formula, decimal salary)
          {
               decimal result = 0;

               if (formula.AppPercent.HasValue)
                    result += salary * (formula.AppPercent.Value / 100m);

               if (formula.AppValue.HasValue)
                    result += formula.AppValue.Value;

               return result;
          }
     }
}
