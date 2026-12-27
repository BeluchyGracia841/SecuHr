using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using SecuHR.Core.Models;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
using SecurHR.Data;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace SecurHR.Data
{
    public class SecurHRDbContext : DbContext
    {
        private readonly ICurrentUser? _user;

        public SecurHRDbContext(DbContextOptions<SecurHRDbContext> options, ICurrentUser? user = null)
            : base(options)
        {
            _user = user;
        }

        // Lues par les filtres ci-dessous à chaque requête.
        private bool Restricted => _user?.IsRestricted ?? false;
        private int? CurrentBranch => _user?.BranchId;

        // ============================================
        // 1. TABLES DE BASE (PARAMÈTRES)
        // ============================================
        public DbSet<Branch> Branches { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Function> Functions { get; set; }
        public DbSet<Schedule> Schedules { get; set; }
        public DbSet<Overtime> Overtimes { get; set; }
        public DbSet<Benefit> Benefits { get; set; }
        public DbSet<SalaryLoan> SalaryLoans { get; set; }
        public DbSet<Deductible> Deductibles { get; set; }
        public DbSet<Formula> Formulas { get; set; }
        public DbSet<Leave> Leaves { get; set; }
        public DbSet<Sanction> Sanctions { get; set; }

        // ============================================
        // 2. TABLES D'AUTHENTIFICATION ET UTILISATEURS
        // ============================================
        public DbSet<UserInvitation> UserInvitations { get; set; }
        public DbSet<UserDb> UserDbs { get; set; }
        public DbSet<PasswordResetToken> PasswordResetTokens { get; set; }

        // ============================================
        // 3. TABLES D'ADRESSES
        // ============================================
        public DbSet<Address> Addresses { get; set; }

        // ============================================
        // 4. TABLES DES POSTES DE TRAVAIL
        // ============================================
        public DbSet<Station> Stations { get; set; }

        // ============================================
        // 5. TABLES RH - ASPIRANTS
        // ============================================
        public DbSet<Applicant> Applicants { get; set; }
        public DbSet<ApplicantFile> ApplicantFiles { get; set; }
        public DbSet<ApplicantEvaluation> ApplicantEvaluations { get; set; }
        public DbSet<ThirdReference> ThirdReferences { get; set; }

        // ============================================
        // 6. TABLES RH - EMPLOYÉS
        // ============================================
        public DbSet<EmployeePi> EmployeePis { get; set; }
        public DbSet<EmployeeContactUrgence> EmployeeContactUrgences { get; set; }
        public DbSet<EmployeeHealthStatus> EmployeeHealthStatuses { get; set; }
        public DbSet<EmployeeDoctorInfo> EmployeeDoctorInfos { get; set; }
        public DbSet<EmployeeDependent> EmployeeDependents { get; set; }
        public DbSet<EmployeeQualification> EmployeeQualifications { get; set; }
        public DbSet<EmployeeExperience> EmployeeExperiences { get; set; }
        public DbSet<EmployeeSalary> EmployeeSalaries { get; set; }
        public DbSet<EmployeeOnboarding> EmployeeOnboardings { get; set; }
        public DbSet<EmployeePromotion> EmployeePromotions { get; set; }
        public DbSet<EmployeeOffboarding> EmployeeOffboardings { get; set; }
        public DbSet<EmployeeLoan> EmployeeLoans { get; set; }
        public DbSet<EmployeeLoanBalance> EmployeeLoanBalances { get; set; }
        public DbSet<EmployeeBenefit> EmployeeBenefits { get; set; }
        public DbSet<EmployeeLeave> EmployeeLeaves { get; set; }
        public DbSet<EmployeeLeaveBal> EmployeeLeaveBals { get; set; }
        public DbSet<EmployeeDeductible> EmployeeDeductibles { get; set; }
        public DbSet<EmployeeAssignment> EmployeeAssignments { get; set; }
        public DbSet<EmployeeSanction> EmployeeSanctions { get; set; }
        public DbSet<EmployeeSchedule> EmployeeSchedules { get; set; }
        public DbSet<EmployeeWorktime> EmployeeWorktimes { get; set; }

        // ============================================
        // 7. TABLE DES RÉFÉRENCES
        // ============================================
        public DbSet<ReferenceLink> ReferenceLinks { get; set; }

        // ============================================
        // 8. TABLES DE PAIE
        // ============================================
        public DbSet<Payroll> Payrolls { get; set; }
        public DbSet<EmployeePayroll> EmployeePayrolls { get; set; }
        public DbSet<EmployeePayrollLine> EmployeePayrollLines { get; set; }
        public DbSet<EmployeeWorktimeOvertime> EmployeeWorktimeOvertimes { get; set; }
        public DbSet<StoredDocument> StoredDocuments { get; set; }

        // ============================================
        // 9. TABLES D'INVENTAIRE
        // ============================================
        public DbSet<Weapon> Weapons { get; set; }
        public DbSet<Munition> Munitions { get; set; }
        public DbSet<Equipment> Equipments { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<Material> Materials { get; set; }
        public DbSet<StockEntry> StockEntries { get; set; }
        public DbSet<StockOut> StockOuts { get; set; }
        public DbSet<AssignmentLog> AssignmentLogs { get; set; }
        public DbSet<StatusLog> StatusLogs { get; set; }
        public DbSet<StatusSum> StatusSums { get; set; }
        public DbSet<StockLog> StockLogs { get; set; }

        // ============================================
        // 9b. TABLES ADMINISTRATION / PARAMÈTRES SYSTÈME
        // ============================================
        public DbSet<SystemConfig> SystemConfigs { get; set; }
        public DbSet<ApiKey> ApiKeys { get; set; }
        public DbSet<BackupRecord> BackupRecords { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<MaintenanceTask> MaintenanceTasks { get; set; }

        // ============================================
        // 9c. COMMUNICATION (MESSAGES / ANNONCES)
        // ============================================
        public DbSet<Message> Messages { get; set; }
        public DbSet<Announcement> Announcements { get; set; }

        // ============================================
        // 10. CONFIGURATIONS DES ENTITÉS
        // ============================================
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ============================================
            // 10.1 CONFIGURATIONS DES CLÉS PRIMAIRES
            // ============================================

            // Branch
            modelBuilder.Entity<Branch>()
                .HasKey(b => b.BranchId);

            // Department
            modelBuilder.Entity<Department>()
                .HasKey(d => d.DeptCode);

            // Function
            modelBuilder.Entity<Function>()
                .HasKey(f => f.FuncCode);

            // Schedule
            modelBuilder.Entity<Schedule>()
                .HasKey(s => s.SchedName);

            // Overtime
            modelBuilder.Entity<Overtime>()
                .HasKey(o => o.OtAbrev);

            // Benefit
            modelBuilder.Entity<Benefit>()
                .HasKey(b => b.BenefitCode);

            // SalaryLoan
            modelBuilder.Entity<SalaryLoan>()
                .HasKey(s => s.SlCode);

            // Deductible
            modelBuilder.Entity<Deductible>()
                .HasKey(d => d.DeductCode);

            // Formula
            modelBuilder.Entity<Formula>()
                .HasKey(f => f.FormCode);

            // Leave
            modelBuilder.Entity<Leave>()
                .HasKey(l => l.LvCode);

            // Sanction
            modelBuilder.Entity<Sanction>()
                .HasKey(s => s.SancCode);

            // UserInvitation
            modelBuilder.Entity<UserInvitation>()
                .HasKey(u => u.CodeInvint);

            // UserDb
            modelBuilder.Entity<UserDb>()
                .HasKey(u => u.Username);

            // PasswordResetToken
            modelBuilder.Entity<PasswordResetToken>(entity =>
            {
                entity.ToTable("password_reset_tokens");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Code).IsRequired().HasMaxLength(6);
                entity.Property(e => e.Expiration).IsRequired();
                entity.Property(e => e.IsUsed).HasDefaultValue(false);
            });

            // Address
            modelBuilder.Entity<Address>()
                .HasKey(a => a.AddressCode);

            // Station
            modelBuilder.Entity<Station>()
                .HasKey(s => s.Scode);

            // Applicant
            modelBuilder.Entity<Applicant>()
                .HasKey(a => a.ApCode);

            // ApplicantFile
            modelBuilder.Entity<ApplicantFile>()
                .HasKey(af => af.ApfCode);

            // ApplicantEvaluation
            modelBuilder.Entity<ApplicantEvaluation>()
                .HasKey(ae => ae.ApCode);

            // ThirdReference
            modelBuilder.Entity<ThirdReference>()
                .HasKey(t => t.TrefCode);

            // EmployeePi
            modelBuilder.Entity<EmployeePi>()
                .HasKey(e => e.EmpCode);

            // EmployeeContactUrgence
            modelBuilder.Entity<EmployeeContactUrgence>()
                .HasKey(ec => ec.EmpCode);

            // EmployeeHealthStatus
            modelBuilder.Entity<EmployeeHealthStatus>()
                .HasKey(eh => eh.EmpCode);

            // EmployeeDoctorInfo
            modelBuilder.Entity<EmployeeDoctorInfo>()
                .HasKey(ed => ed.DocCode);

            // EmployeeDependent
            modelBuilder.Entity<EmployeeDependent>()
                .HasKey(ed => ed.DepCode);

            // EmployeeQualification
            modelBuilder.Entity<EmployeeQualification>()
                .HasKey(eq => eq.QCode);

            // EmployeeExperience
            modelBuilder.Entity<EmployeeExperience>()
                .HasKey(ee => ee.ExpCode);

            // EmployeeSalary
            modelBuilder.Entity<EmployeeSalary>()
                .HasKey(es => es.EmpSalCode);

            // EmployeeOnboarding
            modelBuilder.Entity<EmployeeOnboarding>()
                .HasKey(eo => eo.EmpRntCode);

            modelBuilder.Entity<EmployeeOnboarding>()
                .HasOne(eo => eo.Salary)
                .WithMany(es => es.Onboardings)
                .HasForeignKey(eo => eo.EmpSalCode)
                .OnDelete(DeleteBehavior.Restrict);

            // EmployeePromotion
            modelBuilder.Entity<EmployeePromotion>()
                .HasKey(ep => ep.EmpPromCode);

            modelBuilder.Entity<EmployeePromotion>()
                .HasOne(ep => ep.Salary)
                .WithMany(es => es.Promotions)
                .HasForeignKey(ep => ep.EmpSalCode)
                .OnDelete(DeleteBehavior.Restrict);

            // EmployeeOffboarding
            modelBuilder.Entity<EmployeeOffboarding>()
                .HasKey(eo => eo.EmpOffCode);

            // EmployeeLoan
            modelBuilder.Entity<EmployeeLoan>()
                .HasKey(el => el.EmpLnCode);

            // EmployeeLoanBalance
            modelBuilder.Entity<EmployeeLoanBalance>()
                .HasKey(elb => elb.EmpLnBalCode);

            // EmployeeBenefit
            modelBuilder.Entity<EmployeeBenefit>()
                .HasKey(eb => new { eb.EmpCode, eb.BenefitCode });

            // EmployeeLeave
            modelBuilder.Entity<EmployeeLeave>()
                .HasKey(el => el.EmpLvCode);

            // EmployeeLeaveBal
            modelBuilder.Entity<EmployeeLeaveBal>()
                .HasKey(elb => elb.EmpCode);

            // EmployeeDeductible
            modelBuilder.Entity<EmployeeDeductible>()
                .HasKey(ed => new { ed.EmpCode, ed.DeductCode });

            // EmployeeAssignment
            modelBuilder.Entity<EmployeeAssignment>()
                .HasKey(ea => ea.AssCode);

            // EmployeeSanction
            modelBuilder.Entity<EmployeeSanction>()
                .HasKey(es => es.EmpSancCode);

            // EmployeeSchedule
            modelBuilder.Entity<EmployeeSchedule>()
                .HasKey(es => es.EmpSchedCode);

            // EmployeeWorktime
            modelBuilder.Entity<EmployeeWorktime>()
                .HasKey(ew => ew.EktCode);

            modelBuilder.Entity<EmployeeWorktime>()
                .HasOne(ew => ew.EmployeeSchedule)
                .WithMany(es => es.Worktimes)
                .HasForeignKey(ew => ew.EmpSchedCode)
                .OnDelete(DeleteBehavior.Restrict);

            // ReferenceLink
            modelBuilder.Entity<ReferenceLink>()
                .HasKey(rl => rl.ReferenceCode);

            // Payroll
            modelBuilder.Entity<Payroll>()
                .HasKey(p => p.PyrCode);

            // EmployeePayroll
            modelBuilder.Entity<EmployeePayroll>()
                .HasKey(ep => new { ep.PyCode, ep.EmpCode });

            // Weapon
            modelBuilder.Entity<Weapon>()
                .HasKey(w => w.WpSerie);

            // Munition
            modelBuilder.Entity<Munition>()
                .HasKey(m => m.MntCode);

            // Equipment
            modelBuilder.Entity<Equipment>()
                .HasKey(e => e.EqSerie);

            // Vehicle
            modelBuilder.Entity<Vehicle>()
                .HasKey(v => v.VhVin);

            // Material
            modelBuilder.Entity<Material>()
                .HasKey(m => m.MatCode);

            // StockEntry
            modelBuilder.Entity<StockEntry>()
                .HasKey(se => se.SteCode);

            // StockOut
            modelBuilder.Entity<StockOut>()
                .HasKey(so => so.StoCode);

            // AssignmentLog
            modelBuilder.Entity<AssignmentLog>()
                .HasKey(al => al.AlCode);

            modelBuilder.Entity<AssignmentLog>()
                .HasOne(al => al.StockOut)
                .WithMany()
                .HasForeignKey(al => al.StoCode)
                .OnDelete(DeleteBehavior.Restrict);

            // StatusLog
            modelBuilder.Entity<StatusLog>()
                .HasKey(sl => sl.SlCode);

            // StatusSum
            modelBuilder.Entity<StatusSum>()
                .HasKey(ss => ss.SmCode);

            // StockLog
            modelBuilder.Entity<StockLog>()
                .HasKey(sl => sl.StkCode);

            // ============================================
            // 10.2 RELATIONS (FOREIGN KEYS) - Version simplifiée
            // ============================================

            // Department - Branch
            modelBuilder.Entity<Department>()
                .HasOne(d => d.Branch)
                .WithMany(b => b.Departments)
                .HasForeignKey(d => d.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Schedule - Branch
            modelBuilder.Entity<Schedule>()
                .HasOne(s => s.Branch)
                .WithMany(b => b.Schedules)
                .HasForeignKey(s => s.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Overtime - Branch
            modelBuilder.Entity<Overtime>()
                .HasOne(o => o.Branch)
                .WithMany(b => b.Overtimes)
                .HasForeignKey(o => o.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Benefit - Branch
            modelBuilder.Entity<Benefit>()
                .HasOne(b => b.Branch)
                .WithMany(br => br.Benefits)
                .HasForeignKey(b => b.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // SalaryLoan - Branch
            modelBuilder.Entity<SalaryLoan>()
                .HasOne(s => s.Branch)
                .WithMany(b => b.SalaryLoans)
                .HasForeignKey(s => s.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Deductible - Branch
            modelBuilder.Entity<Deductible>()
                .HasOne(d => d.Branch)
                .WithMany(b => b.Deductibles)
                .HasForeignKey(d => d.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Formula - Deductible
            modelBuilder.Entity<Formula>()
                .HasOne(f => f.Deductible)
                .WithMany(d => d.Formulas)
                .HasForeignKey(f => f.DeductCode)
                .OnDelete(DeleteBehavior.Cascade);

            // Leave - Branch
            modelBuilder.Entity<Leave>()
                .HasOne(l => l.Branch)
                .WithMany(b => b.Leaves)
                .HasForeignKey(l => l.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // Sanction - Branch
            modelBuilder.Entity<Sanction>()
                .HasOne(s => s.Branch)
                .WithMany(b => b.Sanctions)
                .HasForeignKey(s => s.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // UserInvitation - Branch
            modelBuilder.Entity<UserInvitation>()
                .HasOne(ui => ui.Branch)
                .WithMany(b => b.UserInvitations)
                .HasForeignKey(ui => ui.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            // UserDb - UserInvitation
            modelBuilder.Entity<UserDb>()
                .HasOne(ud => ud.UserInvitation)
                .WithOne(ui => ui.UserDb)
                .HasForeignKey<UserDb>(ud => ud.CodeInvint)
                .OnDelete(DeleteBehavior.Cascade);

            // Message - UserDb (expéditeur / destinataire) : Restrict des deux
            // côtés pour éviter les chemins de cascade multiples vers user_db
            // que SQL Server refuse (plusieurs FK CASCADE vers la même table).
            modelBuilder.Entity<Message>()
                .HasOne(m => m.Sender)
                .WithMany()
                .HasForeignKey(m => m.SenderUsername)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Message>()
                .HasOne(m => m.Recipient)
                .WithMany()
                .HasForeignKey(m => m.RecipientUsername)
                .OnDelete(DeleteBehavior.Restrict);

            // Announcement - UserDb (auteur) / Branch (cible, null = globale)
            modelBuilder.Entity<Announcement>()
                .HasOne(a => a.Author)
                .WithMany()
                .HasForeignKey(a => a.AuthorUsername)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Announcement>()
                .HasOne(a => a.Branch)
                .WithMany()
                .HasForeignKey(a => a.BranchId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<EmployeePayrollLine>()
                .HasOne(l => l.EmployeePayroll)
                .WithMany(e => e.Lines)
                .HasForeignKey(l => new { l.PyCode, l.EmpCode })
                .OnDelete(DeleteBehavior.Cascade);

            ApplyBranchFilters(modelBuilder);
        }

        // ============================================
        // 10.3 SÉPARATION PAR BRANCHE
        // ============================================
        // Posée ici, elle vaut pour toutes les lectures sans exception : un écran
        // ajouté plus tard ne peut pas oublier de filtrer.
        private void ApplyBranchFilters(ModelBuilder mb)
        {
            // Paramètres : ceux sans branche sont communs à toutes.
            mb.Entity<Department>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Schedule>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Overtime>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Benefit>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<SalaryLoan>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Deductible>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Leave>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<Sanction>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);
            mb.Entity<StoredDocument>().HasQueryFilter(e => !Restricted || e.BranchId == null || e.BranchId == CurrentBranch);

            // Données de l'agence : strictement la branche de l'utilisateur.
            mb.Entity<Station>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Applicant>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<EmployeePi>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Payroll>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Weapon>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Munition>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Equipment>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Vehicle>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<Material>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<StockEntry>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<StockOut>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<StockLog>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<StatusLog>().HasQueryFilter(e => !Restricted || e.BranchId == CurrentBranch);
            mb.Entity<StatusSum>().HasQueryFilter(e => !Restricted || e.StatusLog.BranchId == CurrentBranch);
            mb.Entity<AssignmentLog>().HasQueryFilter(e => !Restricted || e.StockOut.BranchId == CurrentBranch);

            // Tout ce qui appartient à un employé suit la branche de l'employé.
            mb.Entity<EmployeeSalary>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeLoan>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeBenefit>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeDeductible>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeLeave>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeLeaveBal>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeAssignment>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeSanction>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeSchedule>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeWorktime>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeePayroll>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeDependent>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeQualification>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeExperience>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeDoctorInfo>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeOnboarding>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeePromotion>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);
            mb.Entity<EmployeeOffboarding>().HasQueryFilter(e => !Restricted || e.Employee.BranchId == CurrentBranch);

            // Les heures techniques (CreatedAt, ReadAt...) sont enregistrées en UTC, mais
            // SQL Server ne le retient pas : sans cette précision, le navigateur les prend
            // pour des heures locales. Les dates saisies (embauche, paie...) n'ont pas de
            // fuseau et ne finissent jamais par "At".
            foreach (var property in mb.Model.GetEntityTypes().SelectMany(t => t.GetProperties())
                .Where(p => p.Name.EndsWith("At") && (p.ClrType == typeof(DateTime) || p.ClrType == typeof(DateTime?))))
                property.SetValueConverter(new ValueConverter<DateTime, DateTime>(
                    v => v.Kind == DateTimeKind.Local ? v.ToUniversalTime() : v,
                    v => DateTime.SpecifyKind(v, DateTimeKind.Utc)));
        }

        // ============================================
        // 11. SURCHARGES POUR LA GESTION DES DATES
        // ============================================
        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var entries = ChangeTracker
                .Entries()
                .Where(e => e.Entity is BaseEntity && (e.State == EntityState.Added || e.State == EntityState.Modified));

            Stamp(entries.ToList());
            await RequireOwnEmployeesAsync(cancellationToken);
            await StockLedger.RecordAsync(this, cancellationToken);
            // Les lignes de journal ajoutées ci-dessus doivent être datées aussi.
            Stamp(entries.Where(e => e.State == EntityState.Added).ToList());

            return await base.SaveChangesAsync(cancellationToken);
        }

        // Les filtres ne protègent que les lectures : un code d'employé reçu d'un
        // formulaire doit aussi désigner quelqu'un de la branche.
        private async Task RequireOwnEmployeesAsync(CancellationToken cancellationToken)
        {
            if (!Restricted) return;

            var codes = ChangeTracker.Entries()
                .Where(e => e.State == EntityState.Added && e.Entity is not EmployeePi && e.Metadata.FindProperty("EmpCode") != null)
                .Select(e => e.Property("EmpCode").CurrentValue as string)
                .Where(code => !string.IsNullOrEmpty(code)).Distinct().ToList();
            if (codes.Count == 0) return;

            var local = ChangeTracker.Entries<EmployeePi>().Where(e => e.State == EntityState.Added).Select(e => e.Entity.EmpCode);
            var toFind = codes.Except(local).ToList();
            if (await EmployeePis.CountAsync(e => toFind.Contains(e.EmpCode), cancellationToken) != toFind.Count)
                throw new KeyNotFoundException("Employé non trouvé dans cette branche.");
        }

        private void Stamp(List<Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry> entries)
        {
            foreach (var entityEntry in entries)
            {
                // Un utilisateur limité à une branche ne crée rien ailleurs que chez lui.
                if (Restricted && CurrentBranch != null && entityEntry.State == EntityState.Added)
                {
                    var branch = entityEntry.Metadata.FindProperty("BranchId");
                    if (branch != null) entityEntry.Property("BranchId").CurrentValue = CurrentBranch;
                }

                if (entityEntry.State == EntityState.Added)
                {
                    ((BaseEntity)entityEntry.Entity).CreatedAt = DateTime.UtcNow;
                    ((BaseEntity)entityEntry.Entity).UpdatedAt = DateTime.UtcNow;
                }
                else if (entityEntry.State == EntityState.Modified)
                {
                    // ... et ne déplace rien vers une autre branche.
                    if (Restricted && entityEntry.Metadata.FindProperty("BranchId") != null &&
                        entityEntry.Property("BranchId").IsModified)
                    {
                        entityEntry.Property("BranchId").CurrentValue = entityEntry.Property("BranchId").OriginalValue;
                    }

                    ((BaseEntity)entityEntry.Entity).UpdatedAt = DateTime.UtcNow;
                }
            }
        }

        public override int SaveChanges()
        {
            return SaveChangesAsync().GetAwaiter().GetResult();
        }
    }
}