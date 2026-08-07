using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_loan")]
     public class EmployeeLoan : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpLnCode { get; set; }

          [Required]
          public int SlCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime EmpLnDate { get; set; }

          public decimal EmpLnGrant { get; set; }

          public decimal EmpLnInterest { get; set; } = 0;

          public decimal EmpLnDebt { get; set; }

          public int EmpLnTerm { get; set; }

          public decimal EmpLnLevy { get; set; }

          public decimal EmpLnTlevy { get; set; }

          [Required]
          [StringLength(10)]
          public string EmpLnStatus { get; set; } = "Actif";

          // Navigation properties
          [ForeignKey("SlCode")]
          public virtual SalaryLoan SalaryLoan { get; set; }

          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          public virtual ICollection<EmployeeLoanBalance> LoanBalances { get; set; }
     }
}