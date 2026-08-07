using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_loan_balance")]
     public class EmployeeLoanBalance : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpLnBalCode { get; set; }

          [Required]
          public int EmpLnCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public decimal AccrPmnt { get; set; } = 0;

          public decimal PrvBal { get; set; }

          public decimal ActualBal { get; set; }

          // Navigation properties
          [ForeignKey("EmpLnCode")]
          public virtual EmployeeLoan EmployeeLoan { get; set; }
     }
}