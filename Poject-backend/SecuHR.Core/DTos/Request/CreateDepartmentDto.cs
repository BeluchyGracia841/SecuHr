using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateDepartmentDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le nom du département est requis")]
          [StringLength(80, ErrorMessage = "Le nom ne peut pas dépasser 80 caractères")]
          public string DeptName { get; set; }

          [StringLength(120, ErrorMessage = "La description ne peut pas dépasser 120 caractères")]
          public string? DeptDescrip { get; set; }

          public string DeptStatus { get; set; } = "Actif";

          [StringLength(80, ErrorMessage = "Le nom du responsable ne peut pas dépasser 80 caractères")]
          public string? DeptLead { get; set; }
     }
}