using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_benefit")]
     public class EmployeeBenefit : BaseEntity
     {
          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          public int BenefitCode { get; set; }

          public DateTime EmpBnfDate { get; set; }

          public decimal EmpBnfVal { get; set; }

          public bool EmpBnfPay { get; set; } = false;

          [StringLength(60)]
          public string? EmpBnfComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("BenefitCode")]
          public virtual Benefit Benefit { get; set; }
     }
}