using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Security.Cryptography.Xml;

namespace SecurHR.Core.Models
{
     [Table("third_reference")]
     public class ThirdReference : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int TrefCode { get; set; }

          [Required]
          [StringLength(50)]
          public string RefFullname { get; set; }

          [Required]
          [StringLength(30)]
          public string RefTitle { get; set; }

          [Required]
          [StringLength(50)]
          public string RefOrganizations { get; set; }

          [StringLength(100)]
          [EmailAddress]
          public string? RefEmail { get; set; }

          [Required]
          [StringLength(16)]
          public string RefPhone { get; set; }

          public int? AddressCode { get; set; }

          // Navigation properties
          [ForeignKey("AddressCode")]
          public virtual Address Address { get; set; }

          public virtual ICollection<ReferenceLink> ReferenceLinks { get; set; }
     }
}