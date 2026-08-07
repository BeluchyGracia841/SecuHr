using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_experiences")]
     public class EmployeeExperience : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int ExpCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public DateTime ExpSdate { get; set; }

          public DateTime ExpEdate { get; set; }

          [Required]
          [StringLength(40)]
          public string ExpTitle { get; set; }

          [Required]
          [StringLength(40)]
          public string EmployerName { get; set; }

          [Required]
          [StringLength(30)]
          public string EmployerArea { get; set; }

          [Required]
          [StringLength(50)]
          public string EmployerCountry { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}