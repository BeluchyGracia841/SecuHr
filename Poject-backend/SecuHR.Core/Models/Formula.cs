using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("formula")]
     public class Formula : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int FormCode { get; set; }

          [Required]
          public int DeductCode { get; set; }

          [Required]
          [StringLength(30)]
          public string Parameter { get; set; }

          [Required]
          public decimal ParamValue1 { get; set; }

          public decimal? ParamValue2 { get; set; }

          public decimal? AppPercent { get; set; }

          public decimal? AppValue { get; set; }

          // Navigation properties
          [ForeignKey("DeductCode")]
          public virtual Deductible Deductible { get; set; }
     }
}