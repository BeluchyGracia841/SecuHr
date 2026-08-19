using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("overtime")]
     public class Overtime : BaseEntity
     {
          [Key]
          [StringLength(3)]
          public string OtAbrev { get; set; }

          [Required]
          [StringLength(30)]
          public string OtDesc { get; set; }

          [Required]
          [StringLength(255)]
          public string ScheduleName { get; set; }

          [Required]
          [StringLength(20)]
          public string OtFreq { get; set; }

          public int OtAppTime { get; set; }

          public decimal OtRate { get; set; } = 1.0m;

          [StringLength(60)]
          public string? OtComment { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}