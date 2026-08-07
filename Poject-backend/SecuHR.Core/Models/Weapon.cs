using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("weapon")]
     public class Weapon : BaseEntity
     {
          [Key]
          [StringLength(20)]
          public string WpSerie { get; set; }

          [Required]
          [StringLength(20)]
          public string WpMark { get; set; }

          [Required]
          [StringLength(20)]
          public string WpModel { get; set; }

          [Required]
          [StringLength(20)]
          public string WpCaliber { get; set; }

          [Required]
          [StringLength(20)]
          public string WpType { get; set; }

          [Required]
          [StringLength(15)]
          public string WpCondition { get; set; } = "Excellent";

          [Required]
          [StringLength(15)]
          public string WpStatus { get; set; } = "En stock";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}