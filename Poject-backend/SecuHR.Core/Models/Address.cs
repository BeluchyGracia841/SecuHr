using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("address")]
     public class Address : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int AddressCode { get; set; }

          [StringLength(20)]
          public string? Number { get; set; }

          [Required]
          [StringLength(80)]
          public string Street1 { get; set; }

          [StringLength(80)]
          public string? Street2 { get; set; }

          [Required]
          [StringLength(40)]
          public string City { get; set; }

          [Required]
          [StringLength(16)]
          public string State { get; set; }

          [Required]
          [StringLength(50)]
          public string Country { get; set; }

          [StringLength(160)]
          public string? CompleteAddress { get; set; }

          [StringLength(50)]
          public string? Category { get; set; }
     }
}