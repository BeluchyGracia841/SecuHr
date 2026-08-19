using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("reference_link")]
     public class ReferenceLink : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int ReferenceCode { get; set; }

          public string? EmpCode { get; set; }

          public string? ApCode { get; set; }

          public int? TrefCode { get; set; }

          // Navigation properties
          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("ApCode")]
          public virtual Applicant Applicant { get; set; }

          [ForeignKey("TrefCode")]
          public virtual ThirdReference ThirdReference { get; set; }
     }
}