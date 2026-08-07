using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("applicant_file")]
     public class ApplicantFile : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int ApfCode { get; set; }

          [Required]
          public DateTime ApfDate { get; set; }

          [Required]
          [StringLength(300)]
          public string ApfFile { get; set; }

          public string ApCode { get; set; }

          // Navigation properties
          [ForeignKey("ApCode")]
          public virtual Applicant Applicant { get; set; }
     }
}