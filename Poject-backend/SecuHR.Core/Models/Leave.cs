using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("leaves")]
     public class Leave : BaseEntity
     {
          [Key]
          [StringLength(4)]
          public string LvCode { get; set; }

          [Required]
          [StringLength(40)]
          public string LvName { get; set; }

          [StringLength(120)]
          public string? LvDescrip { get; set; }

          public int LvDuration { get; set; }

          [Required]
          [StringLength(20)]
          public string LvPmtTerm { get; set; }

          public int LvCumulent { get; set; } = 0;

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeLeave> EmployeeLeaves { get; set; }
     }
}