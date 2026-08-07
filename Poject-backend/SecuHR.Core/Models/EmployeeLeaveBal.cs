using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_leave_bal")]
     public class EmployeeLeaveBal : BaseEntity
     {
          [Key]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public decimal EmpLvAlloc { get; set; } = 0;

          [Required]
          [StringLength(10)]
          public string EmpEffecLv { get; set; } = "Actif";

          public decimal EmpLvCons { get; set; } = 0;

          public decimal EmpLvBal { get; set; } = 0;

          [Required]
          [StringLength(10)]
          public string EmpLeaveStatus { get; set; } = "Actif";

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}