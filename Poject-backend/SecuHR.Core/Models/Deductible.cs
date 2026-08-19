using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("deductible")]
     public class Deductible : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int DeductCode { get; set; }

          [Required]
          [StringLength(20)]
          public string DeductName { get; set; }

          [Required]
          [StringLength(8)]
          public string DeductAbrev { get; set; }

          [Required]
          [StringLength(20)]
          public string DeductType { get; set; }

          [Required]
          [StringLength(20)]
          public string DeductBearer { get; set; }

          [StringLength(80)]
          public string? DeductComment { get; set; }

          [StringLength(30)]
          public string? AppParameter { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<Formula> Formulas { get; set; }
          public virtual ICollection<EmployeeDeductible> EmployeeDeductibles { get; set; }
     }
}