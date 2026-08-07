using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_leave")]
     public class EmployeeLeave : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpLvCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(4)]
          public string LeaveCode { get; set; }

          public DateTime EmpLvSdate { get; set; }

          public DateTime EmpLvEdate { get; set; }

          public int EmpLvDuration { get; set; }

          [Required]
          [StringLength(20)]
          public string Status { get; set; } = "Soumis";

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("LeaveCode")]
          public virtual Leave Leave { get; set; }
     }
}