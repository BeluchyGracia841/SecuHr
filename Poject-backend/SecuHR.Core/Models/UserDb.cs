using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("user_db")]
     public class UserDb : BaseEntity
     {
          [Key]
          [StringLength(8)]
          public string Username { get; set; }

          [Required]
          [StringLength(255)]
          public string Passcode { get; set; }

          [Required]
          public int CodeInvint { get; set; }

          // Navigation properties
          [ForeignKey("CodeInvint")]
          public virtual UserInvitation UserInvitation { get; set; }
     }
}