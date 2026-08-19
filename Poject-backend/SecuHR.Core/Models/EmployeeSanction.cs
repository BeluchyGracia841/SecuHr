using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_sanction")]
     public class EmployeeSanction : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpSancCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(4)]
          public string SancCode { get; set; }

          public DateTime EmpSancDate { get; set; }

          public decimal EmpSancValue { get; set; }

          [StringLength(60)]
          public string? SancComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("SancCode")]
          public virtual Sanction Sanction { get; set; }
     }
}