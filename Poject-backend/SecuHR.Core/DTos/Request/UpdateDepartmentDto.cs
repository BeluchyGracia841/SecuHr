using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateDepartmentDto
     {
          public int DeptCode { get; set; }

          [StringLength(80, ErrorMessage = "Le nom ne peut pas dépasser 80 caractères")]
          public string DeptName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string DeptDescrip { get; set; }

          public string DeptStatus { get; set; }

          [StringLength(80, ErrorMessage = "Le nom du responsable ne peut pas dépasser 80 caractères")]
          public string DeptLead { get; set; }
     }
}