using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_promotion")]
     public class EmployeePromotion : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpPromCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          public int FunctCode { get; set; }

          [Required]
          public int EmpSalCode { get; set; }

          public DateTime EmpPromSdate { get; set; }

          [StringLength(60)]
          public string? EmpPromComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("FunctCode")]
          public virtual Function Function { get; set; }

          [ForeignKey("EmpSalCode")]
          public virtual EmployeeSalary Salary { get; set; }
     }
}