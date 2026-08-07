using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_deductible")]
     public class EmployeeDeductible : BaseEntity
     {
          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          public int DeductCode { get; set; }

          public DateTime EmpDctEdate { get; set; }

          [Required]
          [StringLength(10)]
          public string EmpDctStatus { get; set; } = "Actif";

          public decimal EmpDctAmnt { get; set; } = 0;

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("DeductCode")]
          public virtual Deductible Deductible { get; set; }
     }
}