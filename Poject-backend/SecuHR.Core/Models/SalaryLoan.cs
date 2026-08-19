using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("salary_loan")]
     public class SalaryLoan : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int SlCode { get; set; }

          [Required]
          [StringLength(20)]
          public string SlName { get; set; }

          [StringLength(120)]
          public string? SlDescrip { get; set; }

          [Required]
          [StringLength(40)]
          public string SlCategory { get; set; }

          [StringLength(80)]
          public string? SlEligibility { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeLoan> EmployeeLoans { get; set; }
     }
}