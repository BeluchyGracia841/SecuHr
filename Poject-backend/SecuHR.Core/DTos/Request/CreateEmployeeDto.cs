using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateEmployeeDto : BaseRequestDto
     {
          [Required(ErrorMessage = "Le code employé est requis")]
          [StringLength(20, ErrorMessage = "Le code ne peut pas dépasser 20 caractères")]
          public string EmpCode { get; set; }

          [Required(ErrorMessage = "Le prénom est requis")]
          [StringLength(60, ErrorMessage = "Le prénom ne peut pas dépasser 60 caractères")]
          public string EmpFirstname { get; set; }

          [Required(ErrorMessage = "Le nom est requis")]
          [StringLength(40, ErrorMessage = "Le nom ne peut pas dépasser 40 caractères")]
          public string EmpLastname { get; set; }

          [Required(ErrorMessage = "Le téléphone est requis")]
          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string EmpPhone1 { get; set; }

          [StringLength(16, ErrorMessage = "Le téléphone ne peut pas dépasser 16 caractères")]
          [Phone(ErrorMessage = "Format de téléphone invalide")]
          public string? EmpPhone2 { get; set; }

          [EmailAddress(ErrorMessage = "Format d'email invalide")]
          [StringLength(100, ErrorMessage = "L'email ne peut pas dépasser 100 caractères")]
          public string? EmpEmail { get; set; }

          [StringLength(3, ErrorMessage = "Le groupe sanguin doit avoir 3 caractères")]
          public string? EmpBloodg { get; set; }

          [Required(ErrorMessage = "Le statut matrimonial est requis")]
          public string EmpMstatus { get; set; }

          [Required(ErrorMessage = "L'ID est requis")]
          [StringLength(12, ErrorMessage = "L'ID ne peut pas dépasser 12 caractères")]
          public string EmpId { get; set; }

          [Required(ErrorMessage = "Le type d'ID est requis")]
          public string EmpIdType { get; set; }

          [Required(ErrorMessage = "Le sexe est requis")]
          public string EmpSex { get; set; }

          [Required(ErrorMessage = "La date d'embauche est requise")]
          public DateTime EmpHiringDate { get; set; }

          [Required(ErrorMessage = "La date de naissance est requise")]
          public DateTime EmpBirthDate { get; set; }

          public int? AddressCode { get; set; }
     }
}