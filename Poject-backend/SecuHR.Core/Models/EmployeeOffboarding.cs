using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_offboarding")]
     public class EmployeeOffboarding : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int EmpOffCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime EmpOffDate { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpOffReason { get; set; }

          [StringLength(80)]
          public string? EmpOffComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}