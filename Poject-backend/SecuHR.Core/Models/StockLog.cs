using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("stock_log")]
     public class StockLog : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int StkCode { get; set; }

          public DateTime StkDate { get; set; }

          [Required]
          [StringLength(20)]
          public string StkCategory { get; set; }

          [Required]
          [StringLength(60)]
          public string StkDescription { get; set; }

          public string? WpSerie { get; set; }

          public string? EqSerie { get; set; }

          public string? VhVin { get; set; }

          public int? MntCode { get; set; }

          public int? MatCode { get; set; }

          public int StkInit { get; set; } = 0;

          public int StkIn { get; set; } = 0;

          public int StkOut { get; set; } = 0;

          [StringLength(20)]
          public string? StkOutCategorie { get; set; }

          public int StkBal { get; set; } = 0;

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

          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}