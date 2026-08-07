using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeLeaveDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "Le type de congé est requis")]
          [StringLength(4, ErrorMessage = "Le code doit avoir 4 caractères")]
          public string LeaveCode { get; set; }

          [Required(ErrorMessage = "La date de début est requise")]
          public DateTime EmpLvSdate { get; set; }

          [Required(ErrorMessage = "La date de fin est requise")]
          public DateTime EmpLvEdate { get; set; }

          public string Status { get; set; } = "Soumis";
     }
}