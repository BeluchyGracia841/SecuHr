using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("function")]
     public class Function : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int FuncCode { get; set; }

          [Required]
          [StringLength(80)]
          public string FuncName { get; set; }

          [StringLength(120)]
          public string? FuncDescrip { get; set; }
     }
}