using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("stock_out")]
     public class StockOut : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int StoCode { get; set; }

          public DateTime StoDate { get; set; }

          [Required]
          [StringLength(20)]
          public string StoCategory { get; set; }

          [Required]
          [StringLength(60)]
          public string StoDescription { get; set; }

          [Required]
          [StringLength(20)]
          public string StoReason { get; set; }

          [StringLength(22)]
          public string? StoSerie { get; set; }

          public string? WpSerie { get; set; }

          public string? EqSerie { get; set; }

          public string? VhVin { get; set; }

          public int? MntCode { get; set; }

          public int? MatCode { get; set; }

          public int StoQty { get; set; } = 1;

          [StringLength(20)]
          public string? ConsType { get; set; }

          public string? EmpCode { get; set; }

          public string? Scode { get; set; }

          [StringLength(60)]
          public string? ConsName { get; set; }

          [Required]
          [StringLength(15)]
          public string StoCondition { get; set; }

          [Required]
          [StringLength(15)]
          public string StoStatus { get; set; }

          [StringLength(30)]
          public string? StoComment { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("WpSerie")]
          public virtual Weapon Weapon { get; set; }

          [ForeignKey("EqSerie")]
          public virtual Equipment Equipment { get; set; }

          [ForeignKey("VhVin")]
          public virtual Vehicle Vehicle { get; set; }

          [ForeignKey("MntCode")]
          public virtual Munition Munition { get; set; }

          [ForeignKey("MatCode")]
          public virtual Material Material { get; set; }

          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("Scode")]
          public virtual Station Station { get; set; }

          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}