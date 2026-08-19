using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("department")]
     public class Department : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int DeptCode { get; set; }

          [Required]
          [StringLength(80)]
          public string DeptName { get; set; }

          [StringLength(120)]
          public string? DeptDescrip { get; set; }

          [Required]
          [StringLength(15)]
          public string DeptStatus { get; set; } = "Actif";

          [StringLength(80)]
          public string? DeptLead { get; set; }

          public int? BranchId { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }
     }
}