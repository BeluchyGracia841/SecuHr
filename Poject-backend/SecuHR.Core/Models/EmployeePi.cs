using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     [Table("employee_pi")]
     public class EmployeePi : BaseEntity
     {
          [Key]
          [StringLength(20)]
          public string EmpCode { get; set; }

          [Required]
          [StringLength(60)]
          public string EmpFirstname { get; set; }

          [Required]
          [StringLength(40)]
          public string EmpLastname { get; set; }

          [Required]
          [StringLength(16)]
          public string EmpPhone1 { get; set; }

          [StringLength(16)]
          public string? EmpPhone2 { get; set; }

          [StringLength(100)]
          [EmailAddress]
          public string? EmpEmail { get; set; }

          [StringLength(3)]
          public string? EmpBloodg { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpMstatus { get; set; }

          [Required]
          [StringLength(12)]
          public string EmpId { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpIdType { get; set; }

          [Required]
          [StringLength(10)]
          public string EmpSex { get; set; }

          public DateTime EmpHiringDate { get; set; }

          public DateTime EmpBirthDate { get; set; }
          public virtual EmployeeLeaveBal EmployeeLeaveBal { get; set; }

          [Required]
          [StringLength(20)]
          public string EmpStatus { get; set; } = "Actif";

          public int? BranchId { get; set; }

          public int? AddressCode { get; set; }

          // Navigation properties
          [ForeignKey("BranchId")]
          public virtual Branch Branch { get; set; }

          [ForeignKey("AddressCode")]
          public virtual Address Address { get; set; }

          public virtual EmployeeContactUrgence EmployeeContactUrgence { get; set; }
          public virtual EmployeeHealthStatus EmployeeHealthStatus { get; set; }
          public virtual ICollection<EmployeeDoctorInfo> EmployeeDoctors { get; set; }
          public virtual ICollection<EmployeeDependent> Dependents { get; set; }
          public virtual ICollection<EmployeeQualification> Qualifications { get; set; }
          public virtual ICollection<EmployeeExperience> Experiences { get; set; }
          public virtual ICollection<EmployeeSalary> Salaries { get; set; }
          public virtual ICollection<EmployeeOnboarding> Onboardings { get; set; }
          public virtual ICollection<EmployeePromotion> Promotions { get; set; }
          public virtual ICollection<EmployeeOffboarding> Offboardings { get; set; }
          public virtual ICollection<EmployeeLoan> Loans { get; set; }
          public virtual ICollection<EmployeeBenefit> Benefits { get; set; }
          public virtual ICollection<EmployeeLeave> Leaves { get; set; }
          public virtual ICollection<EmployeeDeductible> Deductibles { get; set; }
          public virtual ICollection<EmployeeAssignment> Assignments { get; set; }
          public virtual ICollection<EmployeeSanction> Sanctions { get; set; }
          public virtual ICollection<EmployeeSchedule> Schedules { get; set; }
          public virtual ICollection<EmployeeWorktime> Worktimes { get; set; }
          public virtual ICollection<ReferenceLink> ReferenceLinks { get; set; }
          public virtual ICollection<EmployeePayroll> Payrolls { get; set; }
     }
}