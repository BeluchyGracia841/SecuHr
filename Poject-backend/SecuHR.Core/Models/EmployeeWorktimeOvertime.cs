using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     /// <summary>Heures supplémentaires d'une semaine, par type (ot_abrev).</summary>
     [Table("employee_worktime_overtime")]
     public class EmployeeWorktimeOvertime : BaseEntity
     {
          [Key]
          public int Id { get; set; }

          public int EktCode { get; set; }

          [StringLength(3)]
          public string OtAbrev { get; set; } = "";

          [Column(TypeName = "decimal(18,2)")]
          public decimal Hours { get; set; }

          [ForeignKey("EktCode")]
          public virtual EmployeeWorktime Worktime { get; set; } = null!;
     }
}
