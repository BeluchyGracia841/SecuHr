using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class EmployeeService : BaseService<EmployeePi, CreateEmployeeDto, UpdateEmployeeDto, EmployeeResponseDto>, IEmployeeService
     {
          public EmployeeService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<EmployeeResponseDto> GetEmployeeByCodeAsync(string code)
          {
               var employee = await _dbSet
                   .Include(e => e.Address)
                   .Include(e => e.EmployeeContactUrgence)
                   .Include(e => e.EmployeeHealthStatus)
                   .Include(e => e.EmployeeDoctors)
                       .ThenInclude(d => d.Address)
                   .Include(e => e.Dependents)
                   .Include(e => e.Qualifications)
                   .Include(e => e.Experiences)
                   .Include(e => e.Salaries)
                   .Include(e => e.Onboardings)
                   .Include(e => e.Promotions)
                       .ThenInclude(p => p.Function)
                   .Include(e => e.Offboardings)
                   .FirstOrDefaultAsync(e => e.EmpCode == code);

               if (employee == null)
                    throw new KeyNotFoundException($"L'employé avec le code '{code}' n'existe pas.");

               return _mapper.Map<EmployeeResponseDto>(employee);
          }

          public async Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByStatusAsync(string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(e => e.Address)
                   .Where(e => e.EmpStatus == status);

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(e => e.EmpLastname).ThenBy(e => e.EmpCode)
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByBranchAsync(int branchId, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(e => e.Address)
                   .Where(e => e.BranchId == branchId && e.EmpStatus == "Actif");

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(e => e.EmpLastname).ThenBy(e => e.EmpCode)
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<EmployeeResponseDto>> GetEmployeesByDepartmentAsync(int deptCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(e => e.Address)
                   .Where(e => e.EmpStatus == "Actif" &&
                       // Un employé n'est pas rattaché à un département : on renvoie
                       // ceux de la branche à laquelle le département appartient.
                       _context.Departments.Any(d => d.DeptCode == deptCode && d.BranchId == e.BranchId));

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(e => e.EmpLastname).ThenBy(e => e.EmpCode)
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeResponseDto>>(items)
               };
          }

          public async Task<bool> UpdateEmployeeStatusAsync(string empCode, string status)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    return false;

               employee.EmpStatus = status;
               employee.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               // Si l'employé devient inactif, mettre à jour les statuts associés
               if (status == "Inactif")
               {
                    // Désactiver les affectations
                    var assignments = await _context.EmployeeAssignments
                        .Where(a => a.EmpCode == empCode && a.AssStatus == "Actif")
                        .ToListAsync();

                    foreach (var assignment in assignments)
                    {
                         assignment.AssStatus = "Inactif";
                         assignment.UpdatedAt = DateTime.UtcNow;
                    }

                    // Désactiver les congés
                    var leaveBal = await _context.EmployeeLeaveBals
                        .FirstOrDefaultAsync(l => l.EmpCode == empCode);

                    if (leaveBal != null)
                    {
                         leaveBal.EmpLeaveStatus = "Inactif";
                         leaveBal.EmpEffecLv = "Inactif";
                         leaveBal.EmpLvAlloc = leaveBal.EmpLvCons = leaveBal.EmpLvBal = 0;
                         leaveBal.UpdatedAt = DateTime.UtcNow;
                    }

                    // Désactiver les déductibles
                    var deductibles = await _context.EmployeeDeductibles
                        .Where(d => d.EmpCode == empCode && d.EmpDctStatus == "Actif")
                        .ToListAsync();

                    foreach (var deductible in deductibles)
                    {
                         deductible.EmpDctStatus = "Inactif";
                         deductible.UpdatedAt = DateTime.UtcNow;
                    }

                    await _context.SaveChangesAsync();
               }

               return true;
          }

          public async Task<bool> AddEmployeeContactUrgenceAsync(string empCode, CreateEmployeeContactUrgenceDto contactDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // EmpCode is the primary key of employee_contact_urgence, so an
               // employee holds exactly one emergency contact: saving again updates
               // it instead of inserting a duplicate.
               var contact = await _context.EmployeeContactUrgences.FindAsync(empCode);

               if (contact == null)
               {
                    contact = new EmployeeContactUrgence
                    {
                         EmpCode = empCode,
                         CreatedAt = DateTime.UtcNow
                    };
                    await _context.EmployeeContactUrgences.AddAsync(contact);
               }

               contact.ContactFname = contactDto.ContactFname;
               contact.ContactLname = contactDto.ContactLname;
               contact.ContactNumber = contactDto.ContactNumber;
               contact.ContactLink = contactDto.ContactLink;
               contact.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddEmployeeHealthStatusAsync(string empCode, EmployeeHealthStatusDto healthDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var healthStatus = new EmployeeHealthStatus
               {
                    EmpCode = empCode,
                    Allergy = healthDto.Allergy,
                    AllergyList = healthDto.AllergyList,
                    MedPurpose = healthDto.MedPurpose,
                    DocCode = healthDto.DocCode,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               // Vérifier si l'entrée existe déjà
               var existing = await _context.EmployeeHealthStatuses
                   .FirstOrDefaultAsync(h => h.EmpCode == empCode);

               if (existing != null)
               {
                    // Mettre à jour
                    existing.Allergy = healthDto.Allergy;
                    existing.AllergyList = healthDto.AllergyList;
                    existing.MedPurpose = healthDto.MedPurpose;
                    existing.DocCode = healthDto.DocCode;
                    existing.UpdatedAt = DateTime.UtcNow;

               }
               else
               {
                    await _context.EmployeeHealthStatuses.AddAsync(healthStatus);
               }

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddEmployeeDoctorAsync(string empCode, CreateEmployeeDoctorDto doctorDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var doctor = new EmployeeDoctorInfo
               {
                    EmpCode = empCode,
                    DocName = doctorDto.DocName,
                    DocPhone = doctorDto.DocPhone,
                    AddressCode = doctorDto.AddressCode,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeDoctorInfos.AddAsync(doctor);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<PagedResultDto<EmployeeDoctorResponseDto>> GetAllDoctorsAsync(int page = 1, int pageSize = 10, string search = "")
          {
               var query = _context.EmployeeDoctorInfos
                   .Include(d => d.Address)
                   .AsQueryable();

               if (!string.IsNullOrEmpty(search))
               {
                    query = query.Where(d => d.DocName.Contains(search) || d.DocPhone.Contains(search) || d.EmpCode.Contains(search));
               }

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(d => d.DocName)
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeDoctorResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeDoctorResponseDto>>(items)
               };
          }

          public async Task<EmployeeDoctorResponseDto> GetDoctorByIdAsync(int docCode)
          {
               var doctor = await _context.EmployeeDoctorInfos
                   .Include(d => d.Address)
                   .FirstOrDefaultAsync(d => d.DocCode == docCode);

               if (doctor == null)
                    throw new KeyNotFoundException($"Le médecin avec le code {docCode} n'existe pas.");

               return _mapper.Map<EmployeeDoctorResponseDto>(doctor);
          }

          public async Task<EmployeeDoctorResponseDto> UpdateDoctorAsync(int docCode, CreateEmployeeDoctorDto doctorDto)
          {
               var doctor = await _context.EmployeeDoctorInfos.FindAsync(docCode);
               if (doctor == null)
                    throw new KeyNotFoundException($"Le médecin avec le code {docCode} n'existe pas.");

               doctor.DocName = doctorDto.DocName;
               doctor.DocPhone = doctorDto.DocPhone;
               doctor.AddressCode = doctorDto.AddressCode;
               doctor.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return await GetDoctorByIdAsync(docCode);
          }

          public async Task<bool> DeleteDoctorAsync(int docCode)
          {
               var doctor = await _context.EmployeeDoctorInfos.FindAsync(docCode);
               if (doctor == null)
                    return false;

               _context.EmployeeDoctorInfos.Remove(doctor);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddEmployeeDependentAsync(string empCode, CreateEmployeeDependentDto dependentDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var dependent = new EmployeeDependent
               {
                    EmpCode = empCode,
                    DepFname = dependentDto.DepFname,
                    DepLname = dependentDto.DepLname,
                    DepSex = dependentDto.DepSex,
                    DepBirthdate = dependentDto.DepBirthdate,
                    DepLink = dependentDto.DepLink,
                    DepPhone = dependentDto.DepPhone,
                    DepEmail = dependentDto.DepEmail,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeDependents.AddAsync(dependent);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddEmployeeQualificationAsync(string empCode, CreateEmployeeQualificationDto qualificationDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var qualification = new EmployeeQualification
               {
                    EmpCode = empCode,
                    EmpStudy = qualificationDto.EmpStudy,
                    StudySdate = qualificationDto.StudySdate,
                    StudyEdate = qualificationDto.StudyEdate,
                    StudyDuration = qualificationDto.StudyDuration,
                    StudyGrade = qualificationDto.StudyGrade,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeQualifications.AddAsync(qualification);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddEmployeeExperienceAsync(string empCode, CreateEmployeeExperienceDto experienceDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var experience = new EmployeeExperience
               {
                    EmpCode = empCode,
                    ExpSdate = experienceDto.ExpSdate,
                    ExpEdate = experienceDto.ExpEdate,
                    ExpTitle = experienceDto.ExpTitle,
                    EmployerName = experienceDto.EmployerName,
                    EmployerArea = experienceDto.EmployerArea,
                    EmployerCountry = experienceDto.EmployerCountry,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeExperiences.AddAsync(experience);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> OnboardEmployeeAsync(string empCode, CreateEmployeeOnboardingDto onboardingDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Vérifier si l'employé est inactif
               if (employee.EmpStatus != "Inactif")
               {
                    // Mettre à jour le statut si déjà actif
                    if (employee.EmpStatus == "Actif")
                    {
                         var existingOnboarding = await _context.EmployeeOnboardings
                             .FirstOrDefaultAsync(o => o.EmpCode == empCode);

                         if (existingOnboarding != null)
                         {
                              // Mettre à jour la date d'onboarding
                              existingOnboarding.EmpOnbDate = onboardingDto.EmpOnbDate;
                              existingOnboarding.EmpOnbComment = onboardingDto.EmpOnbComment;
                              existingOnboarding.UpdatedAt = DateTime.UtcNow;
                              await _context.SaveChangesAsync();
                              return true;
                         }
                    }
                    else
                    {
                         throw new InvalidOperationException("L'employé est déjà actif.");
                    }
               }

               // Créer un nouvel onboarding
               var onboarding = new EmployeeOnboarding
               {
                    EmpCode = empCode,
                    EmpOnbDate = onboardingDto.EmpOnbDate,
                    EmpSalCode = onboardingDto.EmpSalCode,
                    EmpOnbComment = onboardingDto.EmpOnbComment,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeOnboardings.AddAsync(onboarding);

               // Mettre à jour le statut de l'employé
               employee.EmpStatus = "Actif";
               employee.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> PromoteEmployeeAsync(string empCode, CreateEmployeePromotionDto promotionDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Vérifier que l'employé est actif
               if (employee.EmpStatus != "Actif")
                    throw new InvalidOperationException("Seul un employé actif peut être promu.");

               var promotion = new EmployeePromotion
               {
                    EmpCode = empCode,
                    FunctCode = promotionDto.FunctCode,
                    EmpSalCode = promotionDto.EmpSalCode,
                    EmpPromSdate = promotionDto.EmpPromSdate,
                    EmpPromComment = promotionDto.EmpPromComment,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeePromotions.AddAsync(promotion);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> OffboardEmployeeAsync(string empCode, CreateEmployeeOffboardingDto offboardingDto)
          {
               var employee = await _dbSet.FindAsync(empCode);
               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Vérifier que l'employé est actif
               if (employee.EmpStatus != "Actif")
                    throw new InvalidOperationException("Seul un employé actif peut être désactivé.");

               var offboarding = new EmployeeOffboarding
               {
                    EmpCode = empCode,
                    EmpOffDate = offboardingDto.EmpOffDate,
                    EmpOffReason = offboardingDto.EmpOffReason,
                    EmpOffComment = offboardingDto.EmpOffComment,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.EmployeeOffboardings.AddAsync(offboarding);

               await _context.SaveChangesAsync();

               // Le départ ferme aussi affectations, congés et déductibles.
               await UpdateEmployeeStatusAsync(empCode, "Inactif");

               return true;
          }

          public async Task<PagedResultDto<EmployeeResponseDto>> SearchEmployeesAsync(string searchTerm, string status, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(e => e.Address)
                   .Where(e => string.IsNullOrEmpty(status) || e.EmpStatus == status);

               if (!string.IsNullOrEmpty(searchTerm))
               {
                    // Chaque mot doit se trouver quelque part dans la fiche.
                    foreach (var t in searchTerm.Split(' ', StringSplitOptions.RemoveEmptyEntries))
                         query = query.Where(e =>
                              e.EmpFirstname.Contains(t) || e.EmpLastname.Contains(t) || e.EmpCode.Contains(t) ||
                              e.EmpId.Contains(t) || e.EmpEmail!.Contains(t) || e.EmpPhone1.Contains(t) ||
                              e.Address.City.Contains(t) || e.EmpBloodg == t);
               }

               var totalCount = await query.CountAsync();
               var items = await query
                   .OrderBy(e => e.EmpLastname).ThenBy(e => e.EmpCode)
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeResponseDto>>(items)
               };
          }

          // ============================================
          // LIGNES RATTACHÉES À UN EMPLOYÉ : MODIFIER, EFFACER
          // ============================================
          private async Task<bool> EditRowAsync<T>(System.Linq.Expressions.Expression<Func<T, bool>> match, object? values) where T : class
          {
               var row = await _context.Set<T>().FirstOrDefaultAsync(match);
               if (row == null) return false;

               if (values == null) _context.Remove(row);
               else _context.Entry(row).CurrentValues.SetValues(values);

               await _context.SaveChangesAsync();
               return true;
          }

          public Task<bool> EditDependentAsync(string empCode, int code, CreateEmployeeDependentDto? dto) =>
               EditRowAsync<EmployeeDependent>(x => x.EmpCode == empCode && x.DepCode == code, dto);

          public Task<bool> EditQualificationAsync(string empCode, int code, CreateEmployeeQualificationDto? dto) =>
               EditRowAsync<EmployeeQualification>(x => x.EmpCode == empCode && x.QCode == code, dto);

          public Task<bool> EditExperienceAsync(string empCode, int code, CreateEmployeeExperienceDto? dto) =>
               EditRowAsync<EmployeeExperience>(x => x.EmpCode == empCode && x.ExpCode == code, dto);

          public Task<bool> EditOnboardingAsync(string empCode, int code, CreateEmployeeOnboardingDto? dto) =>
               EditRowAsync<EmployeeOnboarding>(x => x.EmpCode == empCode && x.EmpRntCode == code, dto);

          public Task<bool> EditPromotionAsync(string empCode, int code, CreateEmployeePromotionDto? dto) =>
               EditRowAsync<EmployeePromotion>(x => x.EmpCode == empCode && x.EmpPromCode == code, dto);

          public Task<bool> EditOffboardingAsync(string empCode, int code, CreateEmployeeOffboardingDto? dto) =>
               EditRowAsync<EmployeeOffboarding>(x => x.EmpCode == empCode && x.EmpOffCode == code, dto);

          public async Task<bool> DeleteContactAsync(string empCode) =>
               await _dbSet.AnyAsync(e => e.EmpCode == empCode) &&
               await EditRowAsync<EmployeeContactUrgence>(x => x.EmpCode == empCode, null);

          // ============================================
          // BÉNÉFICES ET DÉDUCTIBLES
          // ============================================
          public async Task<List<EmployeeBenefitDto>> GetBenefitsAsync(string empCode, string search) =>
               await _context.EmployeeBenefits
                    .Where(b => (empCode == "" || b.EmpCode == empCode) &&
                                (search == "" || (b.Employee.EmpFirstname + " " + b.Employee.EmpLastname).Contains(search) || b.EmpCode.Contains(search)))
                    .OrderBy(b => b.Employee.EmpLastname).ThenBy(b => b.Benefit.BenefitName)
                    .Select(b => new EmployeeBenefitDto
                    {
                         EmpCode = b.EmpCode, EmployeeName = b.Employee.EmpFirstname + " " + b.Employee.EmpLastname,
                         BenefitCode = b.BenefitCode, BenefitName = b.Benefit.BenefitName, EmpBnfDate = b.EmpBnfDate,
                         EmpBnfVal = b.EmpBnfVal, EmpBnfPay = b.EmpBnfPay, EmpBnfComment = b.EmpBnfComment
                    }).ToListAsync();

          /// <summary>Un type de bénéfice par employé : enregistrer à nouveau met la ligne à jour.</summary>
          public async Task SaveBenefitAsync(EmployeeBenefitDto dto)
          {
               await RequireActiveAsync(dto.EmpCode);
               if (!await _context.Benefits.AnyAsync(b => b.BenefitCode == dto.BenefitCode))
                    throw new KeyNotFoundException("Bénéfice non trouvé.");
               if (dto.EmpBnfVal <= 0)
                    throw new InvalidOperationException("La valeur du bénéfice doit être supérieure à zéro.");

               var row = await _context.EmployeeBenefits.FindAsync(dto.EmpCode, dto.BenefitCode);
               if (row == null) _context.EmployeeBenefits.Add(row = new EmployeeBenefit { EmpCode = dto.EmpCode, BenefitCode = dto.BenefitCode });
               row.EmpBnfDate = dto.EmpBnfDate;
               row.EmpBnfVal = dto.EmpBnfVal;
               row.EmpBnfPay = dto.EmpBnfPay;
               row.EmpBnfComment = dto.EmpBnfComment;
               await _context.SaveChangesAsync();
          }

          public Task<bool> DeleteBenefitAsync(string empCode, int benefitCode) =>
               EditRowAsync<EmployeeBenefit>(x => x.EmpCode == empCode && x.BenefitCode == benefitCode, null);

          public async Task<List<EmployeeDeductibleDto>> GetDeductiblesAsync(string empCode, string search) =>
               await _context.EmployeeDeductibles
                    .Where(d => (empCode == "" || d.EmpCode == empCode) &&
                                (search == "" || (d.Employee.EmpFirstname + " " + d.Employee.EmpLastname).Contains(search) || d.EmpCode.Contains(search)))
                    .OrderBy(d => d.Employee.EmpLastname).ThenBy(d => d.Deductible.DeductName)
                    .Select(d => new EmployeeDeductibleDto
                    {
                         EmpCode = d.EmpCode, EmployeeName = d.Employee.EmpFirstname + " " + d.Employee.EmpLastname,
                         DeductCode = d.DeductCode, DeductName = d.Deductible.DeductName, EmpDctEdate = d.EmpDctEdate,
                         EmpDctStatus = d.EmpDctStatus, EmpDctAmnt = d.EmpDctAmnt
                    }).ToListAsync();

          public async Task SaveDeductibleAsync(EmployeeDeductibleDto dto)
          {
               await RequireActiveAsync(dto.EmpCode);
               if (!await _context.Deductibles.AnyAsync(d => d.DeductCode == dto.DeductCode))
                    throw new KeyNotFoundException("Déductible non trouvé.");
               if (dto.EmpDctStatus is not ("Actif" or "Inactif"))
                    throw new InvalidOperationException("Le statut est Actif ou Inactif.");
               if (dto.EmpDctAmnt < 0)
                    throw new InvalidOperationException("Le montant ne peut pas être négatif.");

               var row = await _context.EmployeeDeductibles.FindAsync(dto.EmpCode, dto.DeductCode);
               if (row == null) _context.EmployeeDeductibles.Add(row = new EmployeeDeductible { EmpCode = dto.EmpCode, DeductCode = dto.DeductCode });
               row.EmpDctEdate = dto.EmpDctEdate;
               row.EmpDctStatus = dto.EmpDctStatus;
               row.EmpDctAmnt = dto.EmpDctAmnt;
               await _context.SaveChangesAsync();
          }

          public Task<bool> DeleteDeductibleAsync(string empCode, int deductCode) =>
               EditRowAsync<EmployeeDeductible>(x => x.EmpCode == empCode && x.DeductCode == deductCode, null);

          private async Task RequireActiveAsync(string empCode)
          {
               if (!await _dbSet.AnyAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif"))
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");
          }

          public async Task<EmployeeDashboardDto> GetEmployeeDashboardAsync()
          {
               var totalEmployees = await _dbSet.CountAsync();
               var activeEmployees = await _dbSet.CountAsync(e => e.EmpStatus == "Actif");

               // Compter les employés en congé
               var today = DateTime.Today;
               var onLeave = await _context.EmployeeLeaves
                   .Where(l => (l.Status == "Approuvé" || l.Status == "Pris") && l.EmpLvSdate <= today && l.EmpLvEdate >= today)
                   .Select(l => l.EmpCode).Distinct().CountAsync();

               var inactiveEmployees = await _dbSet.CountAsync(e => e.EmpStatus == "Inactif");

               // Compter les postes actifs
               var activeStations = await _context.Stations
                   .CountAsync(s => s.Status == "Actif");

               // Calculer le total des prêts
               var totalLoans = await _context.EmployeeLoans
                   .Where(l => l.EmpLnStatus == "Actif")
                   .SumAsync(l => l.EmpLnGrant);

               // Calculer le total des bénéfices
               var totalBenefits = await _context.EmployeeBenefits
                   .SumAsync(b => b.EmpBnfVal);

               return new EmployeeDashboardDto
               {
                    TotalEmployees = totalEmployees,
                    ActiveEmployees = activeEmployees,
                    OnLeaveEmployees = onLeave,
                    InactiveEmployees = inactiveEmployees,
                    ActiveStations = activeStations,
                    TotalLoans = totalLoans,
                    TotalBenefits = totalBenefits
               };
          }
     }
}