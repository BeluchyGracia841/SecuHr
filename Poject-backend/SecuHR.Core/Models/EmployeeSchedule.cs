using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_schedule")]
     public class EmployeeSchedule : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpSchedCode { get; set; }

          [Required]
          [StringLength(30)]
          public string SchedName { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime SchedDate { get; set; }

          public TimeSpan StartTime { get; set; }

          public TimeSpan EndTime { get; set; }

          [StringLength(10)]
          public string? SchedRemark { get; set; }

          // Navigation properties
          [ForeignKey("SchedName")]
          public virtual Schedule Schedule { get; set; }

          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          public virtual ICollection<EmployeeWorktime> Worktimes { get; set; }
     }
}