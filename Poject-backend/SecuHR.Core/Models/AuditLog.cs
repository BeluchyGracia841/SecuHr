using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("audit_log")]
     public class AuditLog : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(100)]
          public string Action { get; set; }

          [StringLength(8)]
          public string PerformedBy { get; set; } = "";

          [StringLength(500)]
          public string Details { get; set; } = "";

          [Required]
          [StringLength(20)]
          public string Status { get; set; } = "success"; // "success" | "failed"

          [StringLength(45)]
          public string IpAddress { get; set; } = "";

          // "settings" | "user" | "data" | "security" | "system"
          [Required]
          [StringLength(20)]
          public string Category { get; set; } = "system";
     }
}
