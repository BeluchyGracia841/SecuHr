using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("applicant_evaluation")]
     public class ApplicantEvaluation : BaseEntity
     {
          [Key]
          [StringLength(6)]
          public string ApCode { get; set; }

          public decimal? WrittenScore { get; set; }

          public decimal? PhysicalTest { get; set; }

          [StringLength(160)]
          public string? HealthStatus { get; set; }

          [StringLength(20)]
          public string? TestStatus { get; set; }

          [StringLength(20)]
          public string? ApplicantStatus { get; set; }

          // Navigation properties
          [ForeignKey("ApCode")]
          public virtual Applicant Applicant { get; set; }
     }
}