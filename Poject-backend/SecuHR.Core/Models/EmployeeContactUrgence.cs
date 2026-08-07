using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_contact_urgence")]
     public class EmployeeContactUrgence : BaseEntity
     {
          [Key]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(60)]
          public string ContactFname { get; set; }

          [Required]
          [StringLength(40)]
          public string ContactLname { get; set; }

          [Required]
          [StringLength(16)]
          public string ContactNumber { get; set; }

          [Required]
          [StringLength(20)]
          public string ContactLink { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }
     }
}