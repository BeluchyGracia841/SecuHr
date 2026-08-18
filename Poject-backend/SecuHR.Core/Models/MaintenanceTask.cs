using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("maintenance_task")]
     public class MaintenanceTask : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(120)]
          public string Name { get; set; }

          [StringLength(255)]
          public string Description { get; set; } = "";

          [Required]
          [StringLength(20)]
          public string Status { get; set; } = "pending"; // pending|running|completed|failed

          public int Progress { get; set; } = 0;

          public DateTime? ScheduledAt { get; set; }
          public DateTime? StartedAt { get; set; }
          public DateTime? CompletedAt { get; set; }
     }
}
