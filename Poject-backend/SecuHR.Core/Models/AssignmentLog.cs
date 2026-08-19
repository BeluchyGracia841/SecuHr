using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("assignment_log")]
     public class AssignmentLog : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int AlCode { get; set; }

          [Required]
          public int StoCode { get; set; }

          public DateTime AlDate { get; set; }

          public string? EmpCode { get; set; }

          public string? Scode { get; set; }

          [StringLength(20)]
          public string? ConsType { get; set; }

          [StringLength(60)]
          public string? ConsName { get; set; }

          [Required]
          [StringLength(20)]
          public string AlCategory { get; set; }

          [Required]
          [StringLength(60)]
          public string AlDescription { get; set; }

          [Required]
          [StringLength(20)]
          public string AlReason { get; set; }

          [StringLength(22)]
          public string? AlSerie { get; set; }

          public int AssQty { get; set; }

          public int AlActualStock { get; set; }

          [Required]
          [StringLength(15)]
          public string AlCondition { get; set; }

          [Required]
          [StringLength(20)]
          public string AlStatus { get; set; }

          [StringLength(30)]
          public string? AlComment { get; set; }

          // Navigation properties
          [ForeignKey("StoCode")]
          public virtual StockOut StockOut { get; set; }

          [ForeignKey("EmpCode")]
          public virtual EmployeePi Employee { get; set; }

          [ForeignKey("Scode")]
          public virtual Station Station { get; set; }
     }
}