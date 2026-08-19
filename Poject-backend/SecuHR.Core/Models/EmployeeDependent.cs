using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_dependent")]
     public class EmployeeDependent : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int DepCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(60)]
          public string DepFname { get; set; }

          [Required]
          [StringLength(40)]
          public string DepLname { get; set; }

          [Required]
          [StringLength(10)]
          public string DepSex { get; set; }

          public DateTime DepBirthdate { get; set; }

          [Required]
          [StringLength(30)]
          public string DepLink { get; set; }

          [StringLength(16)]
          public string? DepPhone { get; set; }

          [StringLength(100)]
          [EmailAddress]
          public string? DepEmail { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}