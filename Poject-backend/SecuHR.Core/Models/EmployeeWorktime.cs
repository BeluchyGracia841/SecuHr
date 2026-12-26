using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_worktime")]
     public class EmployeeWorktime : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EktCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          public int EmpSchedCode { get; set; }

          [Required]
          [StringLength(100)]
          public string EmpFullname { get; set; }

          [Required]
          [StringLength(12)]
          public string EmpId { get; set; }

          [Required]
          [StringLength(40)]
          public string EmpStation { get; set; }

          public DateTime EktPeriodStart { get; set; }

          public DateTime EktPeriodEnd { get; set; }

          public decimal EktWorkdays { get; set; }

          [Required]
          [StringLength(60)]
          public string WortimeName { get; set; }

          public decimal EktRegtime { get; set; }

          // Une semaine générée fige ses horaires ; l'écran Activation la rouvre.
          public bool Reopened { get; set; } = false;

          public virtual ICollection<EmployeeWorktimeOvertime> Overtimes { get; set; } = new List<EmployeeWorktimeOvertime>();

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("EmpSchedCode")]
          public virtual EmployeeSchedule EmployeeSchedule { get; set; }
     }
}