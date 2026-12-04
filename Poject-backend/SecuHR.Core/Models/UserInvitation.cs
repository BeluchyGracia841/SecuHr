using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("user_invitation")]
     public class UserInvitation : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int CodeInvint { get; set; }

          [Required]
          [StringLength(60)]
          public string FirstName { get; set; }

          [Required]
          [StringLength(30)]
          public string LastName { get; set; }

          [Required]
          [StringLength(100)]
          public string Fonction { get; set; }

          [Required]
          [StringLength(100)]
          [EmailAddress]
          public string Email { get; set; }

          // 20 leaves room for the longest roles of the spec (§IX): logistic_clerk
          // and dispatch_clerk are 14 characters, which did not fit in 13.
          [Required]
          [StringLength(20)]
          public string UserRole { get; set; }

          [Required]
          [StringLength(8)]
          public string UserStatus { get; set; } = "actif";

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual UserDb UserDb { get; set; }
     }
}