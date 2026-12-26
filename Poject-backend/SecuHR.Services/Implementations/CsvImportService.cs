using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Data;

namespace SecurHR.Services.Implementations
{
     public class ImportFieldDto
     {
          public string Name { get; set; } = "";
          public string Type { get; set; } = "";
          public bool Required { get; set; }
     }

     public class ImportTargetDto
     {
          public string Key { get; set; } = "";
          public string Label { get; set; } = "";
          public List<ImportFieldDto> Fields { get; set; } = new();
     }

     /// <summary>
     /// Import CSV. Chaque ligne passe par le même service que l'écran de saisie :
     /// les règles et les contrôles sont donc les mêmes. Une seule erreur annule
     /// tout l'import, et le message donne le numéro de la ligne.
     /// </summary>
     public class CsvImportService
     {
          private record Target(string Key, string Label, Type Dto, bool NeedsEmployee, Func<string, object, Task> Save);

          private readonly SecurHRDbContext _db;
          private readonly List<Target> _targets;

          public CsvImportService(SecurHRDbContext db, IDepartmentService departments, IFunctionService functions,
               IScheduleService schedules, IOvertimeService overtimes, IBenefitService benefits, ISalaryLoanService loans,
               ISanctionService sanctions, ILeaveService leaves, IEmployeeService employees)
          {
               _db = db;
               Target Of<T>(string key, string label, Func<T, Task> save) => new(key, label, typeof(T), false, (_, dto) => save((T)dto));
               Target For<T>(string key, string label, Func<string, T, Task> save) => new(key, label, typeof(T), true, (emp, dto) => save(emp, (T)dto));

               _targets =
               [
                    Of<CreateDepartmentDto>("department", "Département", x => departments.CreateAsync(x)),
                    Of<CreateFunctionDto>("function", "Fonction", x => functions.CreateAsync(x)),
                    Of<CreateScheduleDto>("schedule", "Horaire", x => schedules.CreateAsync(x)),
                    Of<CreateOvertimeDto>("overtime", "Heure supplémentaire", x => overtimes.CreateAsync(x)),
                    Of<CreateBenefitDto>("benefit", "Bénéfice", x => benefits.CreateAsync(x)),
                    Of<CreateSalaryLoanDto>("salary_loan", "Prêt", x => loans.CreateAsync(x)),
                    Of<CreateSanctionDto>("punish", "Sanction", x => sanctions.CreateAsync(x)),
                    Of<CreateLeaveDto>("leaves", "Congé", x => leaves.CreateAsync(x)),
                    Of<CreateEmployeeDto>("employee_pi", "Employé", x => employees.CreateAsync(x)),
                    For<CreateEmployeeOnboardingDto>("employee_onboarding", "Embauche", (e, x) => employees.OnboardEmployeeAsync(e, x)),
                    For<CreateEmployeePromotionDto>("employee_promotion", "Promotion", (e, x) => employees.PromoteEmployeeAsync(e, x)),
                    For<CreateEmployeeOffboardingDto>("employee_offboarding", "Départ", (e, x) => employees.OffboardEmployeeAsync(e, x))
               ];
          }

          private static readonly NullabilityInfoContext Nullability = new();

          private static bool IsRequired(PropertyInfo p)
          {
               if (p.GetCustomAttribute<RequiredAttribute>() != null) return true;
               if (p.PropertyType.IsValueType) return Nullable.GetUnderlyingType(p.PropertyType) == null && p.PropertyType != typeof(bool);
               lock (Nullability) return Nullability.Create(p).WriteState == NullabilityState.NotNull;
          }

          private static List<PropertyInfo> Properties(Type dto) =>
               dto.GetProperties().Where(p => p.CanWrite && p.Name != "BranchId").ToList();

          public List<ImportTargetDto> GetTargets() => _targets.Select(t => new ImportTargetDto
          {
               Key = t.Key,
               Label = t.Label,
               Fields = (t.NeedsEmployee ? new[] { new ImportFieldDto { Name = "EmpCode", Type = "texte", Required = true } } : [])
                    .Concat(Properties(t.Dto).Select(p => new ImportFieldDto
                    {
                         Name = p.Name, Required = IsRequired(p),
                         Type = (Nullable.GetUnderlyingType(p.PropertyType) ?? p.PropertyType).Name switch
                         {
                              nameof(DateTime) => "date", nameof(TimeSpan) => "heure", nameof(Boolean) => "oui/non",
                              nameof(Int32) or nameof(Decimal) => "nombre", _ => "texte"
                         }
                    })).ToList()
          }).ToList();

          /// <param name="mapping">Champ de l'application -> titre de la colonne du fichier.</param>
          public async Task<int> ImportAsync(string targetKey, Dictionary<string, string> mapping, Stream file)
          {
               var target = _targets.FirstOrDefault(t => t.Key == targetKey)
                    ?? throw new KeyNotFoundException("Table d'import inconnue.");

               using var reader = new StreamReader(file, Encoding.UTF8, true);
               var rows = Parse(await reader.ReadToEndAsync());
               if (rows.Count < 2)
                    throw new InvalidOperationException("Le fichier est vide ou n'a que sa ligne de titres.");

               var headers = rows[0].Cells.Select(c => c.Trim()).ToList();
               var fields = GetTargets().First(t => t.Key == targetKey).Fields;
               var columns = new Dictionary<string, int>();
               foreach (var (field, column) in mapping.Where(m => !string.IsNullOrWhiteSpace(m.Value)))
               {
                    var index = headers.IndexOf(column.Trim());
                    if (index < 0) throw new InvalidOperationException($"La colonne « {column} » n'existe pas dans le fichier.");
                    columns[field] = index;
               }

               var missing = fields.Where(f => f.Required && !columns.ContainsKey(f.Name)).Select(f => f.Name).ToList();
               if (missing.Count > 0)
                    throw new InvalidOperationException($"Champs obligatoires sans colonne : {string.Join(", ", missing)}.");

               var count = 0;
               await _db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
               {
                    _db.ChangeTracker.Clear();
                    count = 0;
                    await using var transaction = await _db.Database.BeginTransactionAsync();
                    foreach (var row in rows.Skip(1))
                    {
                         string Cell(string field) => columns.TryGetValue(field, out var i) && i < row.Cells.Count ? row.Cells[i].Trim() : "";
                         try
                         {
                              var empty = fields.FirstOrDefault(f => f.Required && Cell(f.Name) == "");
                              if (empty != null) throw new InvalidOperationException($"le champ obligatoire {empty.Name} est vide");

                              var dto = Activator.CreateInstance(target.Dto)!;
                              foreach (var p in Properties(target.Dto))
                              {
                                   var text = Cell(p.Name);
                                   if (text != "") p.SetValue(dto, Convert(text, p));
                              }
                              var problems = new List<ValidationResult>();
                              if (!Validator.TryValidateObject(dto, new ValidationContext(dto), problems, true))
                                   throw new InvalidOperationException(problems[0].ErrorMessage);

                              await target.Save(Cell("EmpCode"), dto);
                              count++;
                         }
                         catch (DbUpdateException)
                         {
                              throw new InvalidOperationException($"Ligne {row.Line} : valeur déjà utilisée ou référence inexistante. Rien n'a été importé.");
                         }
                         catch (Exception ex) when (ex is InvalidOperationException or KeyNotFoundException or FormatException)
                         {
                              throw new InvalidOperationException($"Ligne {row.Line} : {ex.Message}. Rien n'a été importé.".Replace("..", "."));
                         }
                    }
                    await transaction.CommitAsync();
               });
               return count;
          }

          private static readonly string[] DateFormats = ["yyyy-MM-dd", "dd/MM/yyyy", "d/M/yyyy", "dd-MM-yyyy", "yyyy-MM-ddTHH:mm:ss"];

          private static object Convert(string text, PropertyInfo property)
          {
               var type = Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType;
               var inv = CultureInfo.InvariantCulture;
               Exception Bad(string expected) => new FormatException($"{property.Name} : « {text} » n'est pas {expected}");

               if (type == typeof(string)) return text;
               if (type == typeof(int)) return int.TryParse(text, NumberStyles.Integer, inv, out var i) ? i : throw Bad("un nombre entier");
               if (type == typeof(decimal)) return decimal.TryParse(text.Replace(" ", "").Replace(',', '.'), NumberStyles.Number, inv, out var d) ? d : throw Bad("un nombre");
               if (type == typeof(DateTime)) return DateTime.TryParseExact(text, DateFormats, inv, DateTimeStyles.None, out var t) ? t : throw Bad("une date (jj/mm/aaaa)");
               if (type == typeof(TimeSpan)) return TimeSpan.TryParse(text, inv, out var h) ? h : throw Bad("une heure (hh:mm)");
               if (type == typeof(bool)) return text.ToLowerInvariant() is "1" or "oui" or "true" or "vrai";
               throw Bad("une valeur acceptée");
          }

          private record Row(int Line, List<string> Cells);

          /// <summary>CSV avec guillemets ; séparateur « ; » ou « , » selon la ligne de titres.</summary>
          private static List<Row> Parse(string text)
          {
               var firstLine = text.Split('\n')[0];
               var separator = firstLine.Count(c => c == ';') >= firstLine.Count(c => c == ',') && firstLine.Contains(';') ? ';' : ',';
               var rows = new List<Row>();
               var cells = new List<string>();
               var cell = new StringBuilder();
               var quoted = false;
               int line = 1, start = 1;

               void EndRow()
               {
                    cells.Add(cell.ToString());
                    cell.Clear();
                    if (cells.Any(c => c.Trim() != "")) rows.Add(new Row(start, cells));
                    cells = new List<string>();
               }

               for (var i = 0; i < text.Length; i++)
               {
                    var c = text[i];
                    if (quoted)
                    {
                         if (c == '"' && i + 1 < text.Length && text[i + 1] == '"') { cell.Append('"'); i++; }
                         else if (c == '"') quoted = false;
                         else { if (c == '\n') line++; cell.Append(c); }
                    }
                    else if (c == '"') quoted = true;
                    else if (c == separator) { cells.Add(cell.ToString()); cell.Clear(); }
                    else if (c == '\n') { EndRow(); start = ++line; }
                    else if (c != '\r') cell.Append(c);
               }
               EndRow();
               return rows;
          }
     }
}
