using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_assignment")]
     public class EmployeeAssignment : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int AssCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(6)]
          public string StationCode { get; set; }

          public DateTime AssDate { get; set; }

          [Required]
          [StringLength(10)]
          public string AssStatus { get; set; } = "Actif";

          [StringLength(60)]
          public string? AssComment { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("StationCode")]
          public virtual Station Station { get; set; }
     }
}