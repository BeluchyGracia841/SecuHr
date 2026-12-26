using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("backup_record")]
     public class BackupRecord : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(120)]
          public string Name { get; set; }

          [Required]
          [StringLength(20)]
          public string Type { get; set; } = "manual"; // "manual" | "automatic"

          [Required]
          [StringLength(500)]
          public string FilePath { get; set; }

          public long SizeBytes { get; set; }

          [StringLength(8)]
          public string CreatedBy { get; set; }

          [Required]
          [StringLength(20)]
          public string Status { get; set; } = "pending"; // "pending" | "completed" | "failed"

          [StringLength(500)]
          public string Notes { get; set; } = "";

          /// <summary>Script SQL compressé. Vide pour les anciens fichiers .bak du volume Docker.</summary>
          public byte[]? Content { get; set; }
     }
}
