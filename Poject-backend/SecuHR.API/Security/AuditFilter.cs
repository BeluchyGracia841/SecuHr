using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using SecurHR.Core.Interfaces.Services;

namespace SecurHR.API.Security
{
     /// <summary>
     /// Inscrit au registre d'audit chaque ajout, modification, suppression, import ou
     /// téléchargement réussi, avec le menu concerné. Posé sur toute l'API : un écran
     /// ajouté plus tard est tracé sans y penser. Seul le chemin est noté, jamais les
     /// données envoyées.
     /// </summary>
     public class AuditFilter : IAsyncActionFilter
     {
          private static readonly Dictionary<string, string> Menus = new()
          {
               ["Address"] = "Adresse", ["Applicant"] = "Aspirant", ["Benefit"] = "Bénéfice", ["Branch"] = "Branche",
               ["Communication"] = "Communication", ["Deductible"] = "Déductible", ["Department"] = "Département",
               ["Documentation"] = "Documentation", ["Employee"] = "Employé", ["EmployeeAssignment"] = "Affectation",
               ["EmployeeLeave"] = "Congé employé", ["EmployeeLoan"] = "Prêt employé", ["EmployeeSalary"] = "Salaire",
               ["EmployeeSanction"] = "Sanction employé", ["EmployeeSchedule"] = "Horaire employé",
               ["EmployeeWorktime"] = "Temps de travail", ["Function"] = "Fonction", ["Inventory"] = "Inventaire",
               ["Leave"] = "Congé", ["Loan"] = "Prêt", ["Overtime"] = "HeureSup", ["Payroll"] = "Paie",
               ["Reference"] = "Référence", ["Sanction"] = "Sanction", ["Schedule"] = "Horaire", ["Station"] = "Poste de travail",
               ["User"] = "Utilisateur"
          };

          private readonly ISystemSettingsService _audit;

          public AuditFilter(ISystemSettingsService audit) => _audit = audit;

          public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
          {
               var done = await next();

               // Connexions et paramètres système s'inscrivent eux-mêmes, avec plus de détail.
               var controller = context.RouteData.Values["controller"]?.ToString() ?? "";
               if (!Menus.TryGetValue(controller, out var menu) || done.Exception != null) return;
               if ((done.Result as ObjectResult)?.StatusCode >= 400) return;

               var request = context.HttpContext.Request;
               var path = request.Path.Value ?? "";
               var action = request.Method switch
               {
                    "GET" when path.EndsWith("/export") || path.EndsWith("/download") => "Téléchargement",
                    "GET" => null,
                    "POST" when request.HasFormContentType => "Chargement",
                    "POST" => "Ajout",
                    "PUT" or "PATCH" => "Modification",
                    "DELETE" => "Suppression",
                    _ => null
               };
               if (action != null)
                    await _audit.LogAsync(action, context.HttpContext.User.Identity?.Name ?? "",
                         $"{menu} : {path}", "success", "", "data");
          }
     }
}
