using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_health_status")]
     public class EmployeeHealthStatus : BaseEntity
     {
          [Key]
          [StringLength(20)]
          public string EmpCode { get; set; }

          public bool Allergy { get; set; } = false;

          [StringLength(160)]
          public string? AllergyList { get; set; }

          [StringLength(160)]
          public string? MedPurpose { get; set; }

          public int? DocCode { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("DocCode")]
          public virtual EmployeeDoctorInfo Doctor { get; set; }
     }
}