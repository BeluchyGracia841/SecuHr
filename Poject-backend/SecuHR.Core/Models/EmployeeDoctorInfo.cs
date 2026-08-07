using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_doctor_info")]
     public class EmployeeDoctorInfo : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int DocCode { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(80)]
          public string DocName { get; set; }

          [Required]
          [StringLength(16)]
          public string DocPhone { get; set; }

          public int? AddressCode { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("AddressCode")]
          public virtual Address Address { get; set; }
     }
}