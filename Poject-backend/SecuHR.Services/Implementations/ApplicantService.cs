using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Compensation;
using SecurHR.Core.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;

namespace SecurHR.Services.Implementations
{
     public class ApplicantService : BaseService<Applicant, CreateApplicantDto, UpdateApplicantDto, ApplicantResponseDto>, IApplicantService
     {
          public ApplicantService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<ApplicantResponseDto> GetApplicantByCodeAsync(string code)
          {
               var applicant = await _dbSet
                   .Include(a => a.Address)
                   .Include(a => a.ApplicantFile)
                   .Include(a => a.ApplicantEvaluation)
                   .Include(a => a.ReferenceLinks)
                       .ThenInclude(rl => rl.ThirdReference)
                   .FirstOrDefaultAsync(a => a.ApCode == code);

               if (applicant == null)
                    throw new KeyNotFoundException($"L'aspirant '{code}' n'existe pas.");

               return _mapper.Map<ApplicantResponseDto>(applicant);
          }

          public async Task<PagedResultDto<ApplicantResponseDto>> GetApplicantsByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(a => a.Address)
                   .Where(a => a.ApplicationStatus == status);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<ApplicantResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<ApplicantResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateApplicantStatusAsync(string apCode, string status, string comment)
          {
               var applicant = await _dbSet.FindAsync(apCode);
               if (applicant == null)
                    return false;

               // Hiring is no longer a side effect of a status change: it needs a
               // salary, so it goes through the hiring call, which asks for one.
               if (status == "Embauché" && applicant.ApplicationStatus != "Embauché")
                    throw new InvalidOperationException(
                        "Pour embaucher un aspirant, utilisez l'embauche : " +
                        "le salaire de l'employé doit être fixé en même temps.");

               applicant.ApplicationStatus = status;
               applicant.StatusComment = comment;
               applicant.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddReferenceToApplicantAsync(string apCode, int trefCode)
          {
               var applicant = await _dbSet.FindAsync(apCode);
               if (applicant == null)
                    throw new KeyNotFoundException("Aspirant non trouvé.");

               var reference = await _context.ThirdReferences
                   .FindAsync(trefCode);

               if (reference == null)
                    throw new KeyNotFoundException("Référence non trouvée.");

               var link = new ReferenceLink
               {
                    ApCode = apCode,
                    TrefCode = trefCode,
                    CreatedAt = DateTime.UtcNow
               };

               await _context.ReferenceLinks.AddAsync(link);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> RemoveReferenceFromApplicantAsync(string apCode, int trefCode)
          {
               var link = await _context.ReferenceLinks
                   .FirstOrDefaultAsync(rl => rl.ApCode == apCode && rl.TrefCode == trefCode);

               if (link == null)
                    return false;

               _context.ReferenceLinks.Remove(link);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> SubmitApplicantFilesAsync(string apCode, string fileList)
          {
               var applicant = await _dbSet.FindAsync(apCode);
               if (applicant == null)
                    throw new KeyNotFoundException("Aspirant non trouvé.");

               // Mettre à jour ou créer le fichier
               var file = await _context.ApplicantFiles
                   .FirstOrDefaultAsync(af => af.ApCode == apCode);

               if (file == null)
               {
                    file = new ApplicantFile
                    {
                         ApCode = apCode,
                         ApfDate = DateTime.UtcNow,
                         ApfFile = fileList,
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };
                    await _context.ApplicantFiles.AddAsync(file);
               }
               else
               {
                    file.ApfFile = fileList;
                    file.UpdatedAt = DateTime.UtcNow;
               }

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> EvaluateApplicantAsync(string apCode, int writtenScore, int physicalTest, string healthStatus)
          {
               var applicant = await _dbSet.FindAsync(apCode);
               if (applicant == null)
                    throw new KeyNotFoundException("Aspirant non trouvé.");

               var evaluation = await _context.ApplicantEvaluations
                   .FirstOrDefaultAsync(ae => ae.ApCode == apCode);

               if (evaluation == null)
               {
                    evaluation = new ApplicantEvaluation
                    {
                         ApCode = apCode,
                         WrittenScore = writtenScore,
                         PhysicalTest = physicalTest,
                         HealthStatus = healthStatus,
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };
                    await _context.ApplicantEvaluations.AddAsync(evaluation);
               }
               else
               {
                    evaluation.WrittenScore = writtenScore;
                    evaluation.PhysicalTest = physicalTest;
                    evaluation.HealthStatus = healthStatus;
                    evaluation.UpdatedAt = DateTime.UtcNow;
               }

               // Déterminer le statut du test
               if (writtenScore >= 70 && physicalTest >= 70)
               {
                    evaluation.TestStatus = "A réussi";
                    evaluation.ApplicantStatus = "En attente";
               }
               else
               {
                    evaluation.TestStatus = "A échoué";
                    evaluation.ApplicantStatus = "Inapte";
               }

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<string> HireApplicantAsync(string apCode, HireApplicantDto hireDto)
          {
               var applicant = await _dbSet
                   .Include(a => a.ApplicantEvaluation)
                   .FirstOrDefaultAsync(a => a.ApCode == apCode);

               if (applicant == null)
                    throw new KeyNotFoundException("Aspirant non trouvé.");

               if (applicant.ApplicationStatus == "Embauché")
                    throw new InvalidOperationException("Cet aspirant a déjà été embauché.");

               if (hireDto == null || hireDto.EmpSalAmount <= 0)
                    throw new InvalidOperationException(
                        "Le salaire de l'employé est requis pour l'embaucher.");

               var hiringDate = hireDto.EmpHiringDate ?? DateTime.UtcNow;

               var employee = new EmployeePi
               {
                    EmpCode = await GenerateEmployeeCodeAsync(),
                    EmpFirstname = applicant.ApFirstname,
                    EmpLastname = applicant.ApLastname,
                    EmpPhone1 = "", // À renseigner plus tard
                    EmpMstatus = "Célibataire", // Valeur par défaut
                    EmpId = applicant.ApCode, // Code temporaire
                    EmpIdType = "Numéro Fiscal",
                    EmpSex = "Homme",
                    EmpHiringDate = hiringDate,
                    EmpBirthDate = DateTime.UtcNow.AddYears(-30),
                    EmpStatus = "Actif",
                    BranchId = applicant.BranchId,
                    AddressCode = applicant.AddressCode,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               var salary = new EmployeeSalary
               {
                    EmpCode = employee.EmpCode,
                    EmpSalSdate = hireDto.EmpSalSdate ?? hiringDate,
                    EmpSalType = string.IsNullOrWhiteSpace(hireDto.EmpSalType) ? "Mois" : hireDto.EmpSalType,
                    EmpSalAmount = hireDto.EmpSalAmount,
                    EmpSalFrequency = PayFrequency.Normalize(hireDto.EmpSalFrequency),
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               // The applicant's new status, the employee and the salary are one
               // move: a half-done hiring would leave either an applicant marked
               // hired with nobody behind it, or an employee who cannot be paid.
               var strategy = _context.Database.CreateExecutionStrategy();

               await strategy.ExecuteAsync(async () =>
               {
                    await using var transaction = await _context.Database.BeginTransactionAsync();

                    applicant.ApplicationStatus = "Embauché";
                    applicant.UpdatedAt = DateTime.UtcNow;

                    await _context.EmployeePis.AddAsync(employee);
                    await _context.EmployeeSalaries.AddAsync(salary);
                    await _context.SaveChangesAsync();

                    await transaction.CommitAsync();
               });

               return employee.EmpCode;
          }

          public async Task<PagedResultDto<ApplicantResponseDto>> SearchApplicantsAsync(string searchTerm, string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(a => a.Address)
                   .Where(a => string.IsNullOrEmpty(status) || a.ApplicationStatus == status);

               if (!string.IsNullOrEmpty(searchTerm))
               {
                    var terms = searchTerm.ToLower().Split(' ');
                    query = query.Where(a =>
                        terms.Any(t =>
                            a.ApFirstname.ToLower().Contains(t) ||
                            a.ApLastname.ToLower().Contains(t) ||
                            a.ApCode.ToLower().Contains(t)
                        )
                    );
               }

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<ApplicantResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<ApplicantResponseDto>>(items)
               };
          }

          // The old version drew a random number in [1000, 9999] and never looked
          // whether it was taken: a repeat is a primary key violation, and with a
          // few hundred employees it stops being unlikely. This counts on from the
          // highest EMP#### already in the table.
          private async Task<string> GenerateEmployeeCodeAsync()
          {
               var existing = await _context.EmployeePis
                   .Where(e => e.EmpCode.StartsWith("EMP"))
                   .Select(e => e.EmpCode)
                   .ToListAsync();

               var highest = existing
                   .Select(code => int.TryParse(code.Substring(3), out var n) ? n : 0)
                   .DefaultIfEmpty(1000)
                   .Max();

               return $"EMP{Math.Max(highest + 1, 1001)}";
          }

          protected override async Task BeforeCreateAsync(Applicant entity, CreateApplicantDto createDto)
          {
               var exists = await IsDuplicateAsync(a => a.ApCode == createDto.ApCode);
               if (exists)
                    throw new InvalidOperationException("Un aspirant avec ce code existe déjà.");
          }
     }
}