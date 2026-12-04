using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_salary")]
     public class EmployeeSalary : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpSalCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime EmpSalSdate { get; set; }

          [Required]
          [StringLength(10)]
          public string EmpSalType { get; set; }

          public decimal EmpSalAmount { get; set; }

          // How often the amount above is paid out: "Mensuel" or "Quinzaine".
          // A monthly amount paid per fortnight is halved at payroll time, so
          // two fortnightly runs add up to the month and never pay it twice.
          [Required]
          [StringLength(10)]
          public string EmpSalFrequency { get; set; } = "Mensuel";

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          public virtual ICollection<EmployeeOnboarding> Onboardings { get; set; }
          public virtual ICollection<EmployeePromotion> Promotions { get; set; }
     }
}