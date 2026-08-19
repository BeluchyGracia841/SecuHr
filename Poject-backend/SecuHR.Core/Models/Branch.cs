using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using static System.Collections.Specialized.BitVector32;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace SecurHR.Core.Models
{
     [Table("branch")]
     public class Branch : BaseEntity
     {
          [Key]
          [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
          public int BranchId { get; set; }

          [Required]
          [StringLength(80)]
          public string BranchName { get; set; }

          [Required]
          [StringLength(120)]
          public string BranchAddress { get; set; }

          [Required]
          [StringLength(15)]
          public string BranchPhone1 { get; set; }

          [StringLength(15)]
          public string? BranchPhone2 { get; set; }

          [StringLength(100)]
          [EmailAddress]
          public string? BranchEmail { get; set; }

          [StringLength(30)]
          public string? BranchSite { get; set; }

          [Required]
          [StringLength(80)]
          public string BranchManager { get; set; }

          [Required]
          [StringLength(20)]
          public string BranchType { get; set; } // Siège Social, Sous-bureau

          [Required]
          [StringLength(20)]
          public string BranchStatus { get; set; } = "Actif"; // Actif, Fermé

          public string? BranchLogo { get; set; }

          // Navigation properties
          public virtual ICollection<Department> Departments { get; set; }
          public virtual ICollection<Schedule> Schedules { get; set; }
          public virtual ICollection<Overtime> Overtimes { get; set; }
          public virtual ICollection<Benefit> Benefits { get; set; }
          public virtual ICollection<SalaryLoan> SalaryLoans { get; set; }
          public virtual ICollection<Deductible> Deductibles { get; set; }
          public virtual ICollection<Leave> Leaves { get; set; }
          public virtual ICollection<Sanction> Sanctions { get; set; }
          public virtual ICollection<UserInvitation> UserInvitations { get; set; }
          public virtual ICollection<Station> Stations { get; set; }
          public virtual ICollection<Applicant> Applicants { get; set; }
          public virtual ICollection<EmployeePi> Employees { get; set; }
          public virtual ICollection<Payroll> Payrolls { get; set; }
          public virtual ICollection<Weapon> Weapons { get; set; }
          public virtual ICollection<Munition> Munitions { get; set; }
          public virtual ICollection<Equipment> Equipments { get; set; }
          public virtual ICollection<Vehicle> Vehicles { get; set; }
          public virtual ICollection<Material> Materials { get; set; }
          public virtual ICollection<StockEntry> StockEntries { get; set; }
          public virtual ICollection<StockOut> StockOuts { get; set; }
          public virtual ICollection<StatusLog> StatusLogs { get; set; }
          public virtual ICollection<StockLog> StockLogs { get; set; }
     }
}