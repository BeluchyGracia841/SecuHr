//using SecuHR.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Security.Cryptography.Xml;

namespace SecurHR.Core.Models
{
     [Table("applicant")]
     public class Applicant : BaseEntity
     {
          [Key]
          [StringLength(6)]
          public string ApCode { get; set; }

          [Required]
          [StringLength(60)]
          public string ApFirstname { get; set; }

          [Required]
          [StringLength(40)]
          public string ApLastname { get; set; }

          public decimal? ApHeight { get; set; }

          public decimal? ApWeight { get; set; }

          [Required]
          [StringLength(20)]
          public string ApTraining { get; set; }

          public int? ApfCode { get; set; }

          [Required]
          [StringLength(20)]
          public string ApplicationStatus { get; set; } = "Éligible";

          [StringLength(80)]
          public string? StatusComment { get; set; }

          public int? BranchId { get; set; }

          public int? AddressCode { get; set; }

          // Navigation properties
          [ForeignKey("ApfCode")]
          public virtual ApplicantFile ApplicantFile { get; set; }

          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          [ForeignKey("AddressCode")]
          public virtual Address Address { get; set; }

          public virtual ApplicantEvaluation ApplicantEvaluation { get; set; }
          public virtual ICollection<ReferenceLink> ReferenceLinks { get; set; }
     }
}