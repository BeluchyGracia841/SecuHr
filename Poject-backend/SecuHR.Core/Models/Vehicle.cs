using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("vehicle")]
     public class Vehicle : BaseEntity
     {
          [Key]
          [StringLength(17)]
          public string VhVin { get; set; }

          [Required]
          [StringLength(8)]
          public string VhEngineserie { get; set; }

          [Required]
          [StringLength(20)]
          public string VhMark { get; set; }

          [Required]
          [StringLength(20)]
          public string VhModel { get; set; }

          public int VhYear { get; set; }

          [Required]
          [StringLength(10)]
          public string VhPower { get; set; }

          [Required]
          [StringLength(20)]
          public string VhType { get; set; }

          [Required]
          [StringLength(15)]
          public string VhColor { get; set; }

          [Required]
          [StringLength(15)]
          public string VhCondition { get; set; } = "Excellent";

          [Required]
          [StringLength(15)]
          public string VhStatus { get; set; } = "En stock";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}