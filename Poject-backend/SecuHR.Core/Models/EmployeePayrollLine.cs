using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     /// <summary>
     /// Détail d'une fiche de paie : une ligne par type d'heure supplémentaire,
     /// bénéfice, déductible, prêt ou sanction. Le cadre conceptuel décrit une
     /// colonne par type ; une ligne par type donne la même chose sans modifier
     /// la structure de la base à chaque nouveau paramètre.
     /// </summary>
     [Table("employee_payroll_line")]
     public class EmployeePayrollLine : BaseEntity
     {
          public const string Overtime = "HeureSup";
          public const string Benefit = "Bénéfice";
          public const string Deductible = "Déductible";
          public const string Loan = "Prêt";
          public const string Sanction = "Sanction";

          [Key]
          public int LineCode { get; set; }

          [StringLength(10)]
          public string PyCode { get; set; } = "";

          [StringLength(20)]
          public string EmpCode { get; set; } = "";

          [StringLength(12)]
          public string Kind { get; set; } = "";

          /// <summary>Code du paramètre : ot_abrev, benefit_code, deduct_abrev, emp_ln_code, sanc_code.</summary>
          [StringLength(20)]
          public string Reference { get; set; } = "";

          [StringLength(60)]
          public string Label { get; set; } = "";

          /// <summary>Nombre d'heures, pour les heures supplémentaires.</summary>
          [Column(TypeName = "decimal(18,2)")]
          public decimal? Quantity { get; set; }

          [Column(TypeName = "decimal(18,2)")]
          public decimal Amount { get; set; }

          public virtual EmployeePayroll EmployeePayroll { get; set; } = null!;
     }
}
