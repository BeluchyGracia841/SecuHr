using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("message")]
     public class Message : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int Id { get; set; }

          [Required]
          [StringLength(8)]
          public string SenderUsername { get; set; }

          [Required]
          [StringLength(8)]
          public string RecipientUsername { get; set; }

          [Required]
          [StringLength(150)]
          public string Subject { get; set; }

          [Required]
          public string Body { get; set; }

          public bool IsRead { get; set; } = false;

          public DateTime? ReadAt { get; set; }

          [ForeignKey("SenderUsername")]
          public virtual UserDb Sender { get; set; }

          [ForeignKey("RecipientUsername")]
          public virtual UserDb Recipient { get; set; }
     }
}
