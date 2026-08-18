using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("api_key")]
     public class ApiKey : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(80)]
          public string Name { get; set; }

          // Identifiant public de la clé (visible dans la liste, ex: "shr_live_xxx").
          [Required]
          [StringLength(64)]
          public string KeyValue { get; set; }

          // Hash SHA256 du secret - le secret en clair n'est renvoyé qu'une seule
          // fois, au moment de la création (comme Stripe/GitHub tokens).
          [Required]
          [StringLength(255)]
          public string SecretHash { get; set; }

          [StringLength(255)]
          public string Description { get; set; } = "";

          public bool IsActive { get; set; } = true;
          public DateTime? LastUsedAt { get; set; }
          public DateTime? ExpiresAt { get; set; }
     }
}
