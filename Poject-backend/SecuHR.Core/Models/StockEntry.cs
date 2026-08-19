using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("stock_entry")]
     public class StockEntry : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int SteCode { get; set; }

          public DateTime SteDate { get; set; }

          [Required]
          [StringLength(20)]
          public string SteCategory { get; set; }

          [Required]
          [StringLength(60)]
          public string SteName { get; set; }

          [StringLength(22)]
          public string? SteSerie { get; set; }

          public string? WpSerie { get; set; }

          public string? EqSerie { get; set; }

          public string? VhVin { get; set; }

          public int? MntCode { get; set; }

          public int? MatCode { get; set; }

          public int SteQty { get; set; } = 1;

          [Required]
          [StringLength(15)]
          public string SteCondition { get; set; }

          [Required]
          [StringLength(15)]
          public string SteStatus { get; set; } = "En stock";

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