using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("status_sum")]
     public class StatusSum : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int SmCode { get; set; }

          [Required]
          public int SlCode { get; set; }

          [Required]
          [StringLength(60)]
          public string SmDescription { get; set; }

          [Required]
          [StringLength(20)]
          public string SmCategory { get; set; }

          [Required]
          [StringLength(15)]
          public string SmCondition { get; set; }

          public DateTime SmDate { get; set; }

          public int SmInitial { get; set; } = 0;

          public int SmIn { get; set; } = 0;

          public int SmOut { get; set; } = 0;

          public int SmBalance { get; set; } = 0;

          // Navigation properties
          [ForeignKey("SlCode")]
          public virtual StatusLog StatusLog { get; set; }
     }
}