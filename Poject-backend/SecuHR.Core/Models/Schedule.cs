using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("schedule")]
     public class Schedule : BaseEntity
     {
          [Key]
          [StringLength(30)]
          public string SchedName { get; set; }

          [Required]
          [StringLength(6)]
          public string SchedAbrev { get; set; }

          [StringLength(120)]
          public string? SchedDescrip { get; set; }

          public int StartDayInitial { get; set; } = 0;

          public TimeSpan SchedStartTime { get; set; }

          public int EndDayInitial { get; set; } = 0;

          public TimeSpan SchedEndTime { get; set; }

          [Required]
          [StringLength(20)]
          public string OvertimeStatus { get; set; } = "Applicable";

          [Required]
          [StringLength(15)]
          public string OvertimeMethod { get; set; } = "Journalier";

          public int OvertimeStartHour { get; set; } = 0;

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeSchedule> EmployeeSchedules { get; set; }
     }
}