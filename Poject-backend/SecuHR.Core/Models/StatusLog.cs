using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("status_log")]
     public class StatusLog : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int SlCode { get; set; }

          public DateTime SlDate { get; set; }

          [Required]
          [StringLength(20)]
          public string SlCategory { get; set; }

          [Required]
          [StringLength(60)]
          public string SlDescription { get; set; }

          [StringLength(22)]
          public string? SlSerie { get; set; }

          public string? WpSerie { get; set; }

          public string? EqSerie { get; set; }

          public string? VhVin { get; set; }

          public int? MntCode { get; set; }

          public int? MatCode { get; set; }

          public int StlQty { get; set; }

          [Required]
          [StringLength(20)]
          public string SlStatus { get; set; }

          [Required]
          [StringLength(15)]
          public string SlCondition { get; set; }

          [StringLength(30)]
          public string? SlComment { get; set; }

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