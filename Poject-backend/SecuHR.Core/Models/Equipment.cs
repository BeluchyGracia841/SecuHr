using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("equipment")]
     public class Equipment : BaseEntity
     {
          [Key]
          [StringLength(22)]
          public string EqSerie { get; set; }

          [Required]
          [StringLength(20)]
          public string EqMark { get; set; }

          [Required]
          [StringLength(30)]
          public string EqModel { get; set; }

          [Required]
          [StringLength(30)]
          public string EqType { get; set; }

          [StringLength(10)]
          public string? EqRef { get; set; }

          [Required]
          [StringLength(15)]
          public string EqCondition { get; set; } = "Excellent";

          [Required]
          [StringLength(15)]
          public string EqStatus { get; set; } = "En stock";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}