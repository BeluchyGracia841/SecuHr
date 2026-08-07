using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("materials")]
     public class Material : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int MatCode { get; set; }

          [Required]
          [StringLength(50)]
          public string MatType { get; set; }

          [Required]
          [StringLength(20)]
          public string MatPackage { get; set; }

          [Required]
          [StringLength(15)]
          public string MatCondition { get; set; } = "Excellent";

          [Required]
          [StringLength(15)]
          public string MatStatus { get; set; } = "En stock";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}