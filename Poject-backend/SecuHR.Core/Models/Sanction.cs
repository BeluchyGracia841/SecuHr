using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("sanction")]
     public class Sanction : BaseEntity
     {
          [Key]
          [StringLength(4)]
          public string SancCode { get; set; }

          [Required]
          [StringLength(40)]
          public string SancName { get; set; }

          [StringLength(120)]
          public string? SancDescrip { get; set; }

          public decimal SancValue { get; set; } = 0;

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeSanction> EmployeeSanctions { get; set; }
     }
}