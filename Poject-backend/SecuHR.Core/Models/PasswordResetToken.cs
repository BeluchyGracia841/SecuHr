using SecurHR.Core.Models;
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecuHR.Core.Models
{
     [Table("password_reset_tokens")]
     public class PasswordResetToken : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(100)]
          [EmailAddress]
          public string Email { get; set; }

          [Required]
          [StringLength(6)]
          public string Code { get; set; }

          [Required]
          public DateTime Expiration { get; set; }

          public bool IsUsed { get; set; } = false;

          // Essais ratés : au-delà de 5, le code est annulé.
          public int Attempts { get; set; } = 0;
     }
}