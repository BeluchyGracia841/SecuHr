using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("benefit")]
     public class Benefit : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int BenefitCode { get; set; }

          [Required]
          [StringLength(20)]
          public string BenefitName { get; set; }

          [StringLength(120)]
          public string? BenefitDescrip { get; set; }

          [StringLength(80)]
          public string? BenefitEligibility { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeBenefit> EmployeeBenefits { get; set; }
     }
}