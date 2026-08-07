using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("munition")]
     public class Munition : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int MntCode { get; set; }

          [Required]
          [StringLength(20)]
          public string MntCaliber { get; set; }

          [Required]
          [StringLength(20)]
          public string MntPackage { get; set; }

          [Required]
          [StringLength(15)]
          public string MntCondition { get; set; } = "Excellent";

          [Required]
          [StringLength(15)]
          public string MntStatus { get; set; } = "En stock";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}