using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("announcement")]
     public class Announcement : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(150)]
          public string Title { get; set; }

          [Required]
          public string Body { get; set; }

          [Required]
          [StringLength(8)]
          public string AuthorUsername { get; set; }

          // null = annonce globale (toutes les branches)
          public int? BranchId { get; set; }

          public bool IsActive { get; set; } = true;

          public DateTime? PublishedAt { get; set; }

          [ForeignKey("AuthorUsername")]
          public virtual UserDb Author { get; set; }

          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}
