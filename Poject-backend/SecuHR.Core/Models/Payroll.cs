using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("payroll")]
     public class Payroll : BaseEntity
     {
          [Key]
          [StringLength(10)]
          public string PyrCode { get; set; }

          public DateTime PyrDate { get; set; }

          [Required]
          [StringLength(20)]
          public string PyrName { get; set; }

          public DateTime PyrStartdate { get; set; }

          public DateTime PyrEnddate { get; set; }

          [Required]
          [StringLength(10)]
          public string PyrStatus { get; set; } = "En cours";

          // "Mensuel" or "Quinzaine": a run only pays the employees whose salary
          // carries the same frequency, so nobody is paid twice or by halves.
          [Required]
          [StringLength(10)]
          public string PyrFrequency { get; set; } = "Mensuel";

          public decimal PyrTgsalary { get; set; } = 0;

          public decimal OtherTearnings { get; set; } = 0;

          public decimal PyrTwidthdraw { get; set; } = 0;

          public decimal PyrTsnalary { get; set; } = 0;

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeePayroll> EmployeePayrolls { get; set; }
     }
}