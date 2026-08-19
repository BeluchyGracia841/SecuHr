using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_onboarding")]
     public class EmployeeOnboarding : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpRntCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime EmpOnbDate { get; set; }

          [Required]
          public int EmpSalCode { get; set; }

          [StringLength(80)]
          public string? EmpOnbComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("EmpSalCode")]
          public virtual EmployeeSalary Salary { get; set; }
     }
}