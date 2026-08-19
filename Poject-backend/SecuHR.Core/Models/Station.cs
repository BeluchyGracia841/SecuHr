using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("station")]
     public class Station : BaseEntity
     {
          [Key]
          [StringLength(6)]
          public string Scode { get; set; }

          [Required]
          [StringLength(40)]
          public string Sname { get; set; }

          [Required]
          [StringLength(60)]
          public string ScontactName { get; set; }

          [Required]
          [StringLength(40)]
          public string ScontactTitle { get; set; }

          [Required]
          [StringLength(16)]
          public string ScontactPhone { get; set; }

          [StringLength(100)]
          [EmailAddress]
          public string? ScontactEmail { get; set; }

          public DateTime SopenDate { get; set; }

          public int? SaddressCode { get; set; }

          [StringLength(255)]
          public string Saddress { get; set; }

          [Required]
          [StringLength(10)]
          public string Status { get; set; } = "Actif";

          public DateTime? ClosureDate { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("SaddressCode")]
          public virtual Address Address { get; set; }

          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          public virtual ICollection<EmployeeAssignment> EmployeeAssignments { get; set; }
     }
}