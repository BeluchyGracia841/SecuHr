using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_payroll")]
     public class EmployeePayroll : BaseEntity
     {
          [Required]
          [StringLength(10)]
          public string PyCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          // Holds "Lastname, Firstname" built from employee_pi, where the two
          // columns are 40 and 60 characters: 40 + ", " + 60 = 102.
          [Required]
          [StringLength(102)]
          public string EmpyrName { get; set; }

          [Required]
          [StringLength(12)]
          public string EmpId { get; set; }

          public decimal EmpyrGsalary { get; set; } = 0;

          public decimal EmpyrOthearnings { get; set; } = 0;

          public decimal EmpyrBacklog { get; set; } = 0;

          public decimal EmpyrAllwithdraws { get; set; } = 0;

          public decimal EmpyrNsalary { get; set; } = 0;

          [Column(TypeName = "decimal(18,2)")]
          public decimal EmpyrTovertime { get; set; } = 0;
          [Column(TypeName = "decimal(18,2)")]
          public decimal EmpyrTbenefit { get; set; } = 0;
          [Column(TypeName = "decimal(18,2)")]
          public decimal EmpyrTdeductible { get; set; } = 0;
          [Column(TypeName = "decimal(18,2)")]
          public decimal EmpyrTsloan { get; set; } = 0;
          [Column(TypeName = "decimal(18,2)")]
          public decimal EmpyrTsanc { get; set; } = 0;

          public virtual ICollection<EmployeePayrollLine> Lines { get; set; } = new List<EmployeePayrollLine>();

          // Navigation properties
          [ForeignKey("PyCode")]
          public virtual Payroll Payroll { get; set; }

          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}