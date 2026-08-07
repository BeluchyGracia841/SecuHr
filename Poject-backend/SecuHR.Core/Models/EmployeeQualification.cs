using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_qualifications")]
     public class EmployeeQualification : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int QCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(50)]
          public string EmpStudy { get; set; }

          public DateTime StudySdate { get; set; }

          public DateTime StudyEdate { get; set; }

          [Required]
          [StringLength(20)]
          public string StudyDuration { get; set; }

          [Required]
          [StringLength(20)]
          public string StudyGrade { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}