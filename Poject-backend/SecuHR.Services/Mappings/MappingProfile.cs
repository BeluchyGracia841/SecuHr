using AutoMapper;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System.Linq;
using SecurHR.Data;
namespace SecurHR.Services.Mappings
{
     public class MappingProfile : Profile
     {
          public MappingProfile()
          {
               // ============================================
               // BRANCH
               // ============================================
               CreateMap<Branch, BranchResponseDto>();
               CreateMap<CreateBranchDto, Branch>();
               CreateMap<UpdateBranchDto, Branch>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // DEPARTMENT
               // ============================================
               CreateMap<Department, DepartmentResponseDto>()
                   .ForMember(dest => dest.BranchName, opt => opt.MapFrom(src => src.Branch.BranchName));
               CreateMap<CreateDepartmentDto, Department>();
               CreateMap<UpdateDepartmentDto, Department>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // FUNCTION
               // ============================================
               CreateMap<Function, FunctionResponseDto>();
               CreateMap<CreateFunctionDto, Function>();
               CreateMap<UpdateFunctionDto, Function>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // SCHEDULE
               // ============================================
               CreateMap<Schedule, ScheduleResponseDto>();
               CreateMap<CreateScheduleDto, Schedule>();
               CreateMap<UpdateScheduleDto, Schedule>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // OVERTIME
               // ============================================
               CreateMap<Overtime, OvertimeResponseDto>();
               CreateMap<CreateOvertimeDto, Overtime>();
               CreateMap<UpdateOvertimeDto, Overtime>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // BENEFIT
               // ============================================
               CreateMap<Benefit, BenefitResponseDto>();
               CreateMap<CreateBenefitDto, Benefit>();
               CreateMap<UpdateBenefitDto, Benefit>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // SALARY LOAN
               // ============================================
               CreateMap<SalaryLoan, SalaryLoanResponseDto>();
               CreateMap<CreateSalaryLoanDto, SalaryLoan>();
               CreateMap<UpdateSalaryLoanDto, SalaryLoan>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // DEDUCTIBLE
               // ============================================
               CreateMap<Deductible, DeductibleResponseDto>()
                   .ForMember(dest => dest.Formulas, opt => opt.MapFrom(src => src.Formulas));
               CreateMap<CreateDeductibleDto, Deductible>()
                   .ForMember(dest => dest.Formulas, opt => opt.Ignore()); // Ajoutées explicitement dans DeductibleService.AfterCreateAsync — le mapping automatique créait un doublon
               CreateMap<UpdateDeductibleDto, Deductible>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // FORMULA
               // ============================================
               CreateMap<Formula, FormulaResponseDto>();
               CreateMap<CreateFormulaDto, Formula>();
               CreateMap<UpdateFormulaDto, Formula>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // LEAVE
               // ============================================
               CreateMap<Leave, LeaveResponseDto>();
               CreateMap<CreateLeaveDto, Leave>();
               CreateMap<UpdateLeaveDto, Leave>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // SANCTION
               // ============================================
               CreateMap<Sanction, SanctionResponseDto>();
               CreateMap<CreateSanctionDto, Sanction>();
               CreateMap<UpdateSanctionDto, Sanction>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // USER
               // ============================================
               CreateMap<UserDb, UserResponseDto>()
                   .ForMember(dest => dest.FirstName, opt => opt.MapFrom(src => src.UserInvitation.FirstName))
                   .ForMember(dest => dest.LastName, opt => opt.MapFrom(src => src.UserInvitation.LastName))
                   .ForMember(dest => dest.Fonction, opt => opt.MapFrom(src => src.UserInvitation.Fonction))
                   .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.UserInvitation.Email))
                   .ForMember(dest => dest.UserRole, opt => opt.MapFrom(src => src.UserInvitation.UserRole))
                   .ForMember(dest => dest.UserStatus, opt => opt.MapFrom(src => src.UserInvitation.UserStatus));
               CreateMap<CreateUserDto, UserDb>();
               CreateMap<UpdateUserDto, UserDb>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // ADDRESS
               // ============================================
               CreateMap<Address, AddressResponseDto>();
               CreateMap<CreateAddressDto, Address>();
               CreateMap<UpdateAddressDto, Address>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // STATION
               // ============================================
               CreateMap<Station, StationResponseDto>()
                   .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address));
               CreateMap<CreateStationDto, Station>();
               CreateMap<UpdateStationDto, Station>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // APPLICANT
               // ============================================
               CreateMap<Applicant, ApplicantResponseDto>()
                   .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => $"{src.ApFirstname} {src.ApLastname}"))
                   .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address))
                   .ForMember(dest => dest.ApplicantFile, opt => opt.MapFrom(src => src.ApplicantFile))
                   .ForMember(dest => dest.Evaluation, opt => opt.MapFrom(src => src.ApplicantEvaluation))
                   .ForMember(dest => dest.ReferenceLinks, opt => opt.MapFrom(src => src.ReferenceLinks));
               CreateMap<CreateApplicantDto, Applicant>();
               CreateMap<UpdateApplicantDto, Applicant>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               CreateMap<ApplicantFile, ApplicantFileResponseDto>();
               CreateMap<ApplicantEvaluation, ApplicantEvaluationResponseDto>();

               // ============================================
               // EMPLOYEE
               // ============================================
               CreateMap<EmployeePi, EmployeeResponseDto>()
                   .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => $"{src.EmpFirstname} {src.EmpLastname}"))
                   .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address))
                   .ForMember(dest => dest.ContactUrgence, opt => opt.MapFrom(src => src.EmployeeContactUrgence))
                   .ForMember(dest => dest.HealthStatus, opt => opt.MapFrom(src => src.EmployeeHealthStatus))
                   .ForMember(dest => dest.Doctors, opt => opt.MapFrom(src => src.EmployeeDoctors))
                   .ForMember(dest => dest.Dependents, opt => opt.MapFrom(src => src.Dependents))
                   .ForMember(dest => dest.Qualifications, opt => opt.MapFrom(src => src.Qualifications))
                   .ForMember(dest => dest.Experiences, opt => opt.MapFrom(src => src.Experiences))
                   .ForMember(dest => dest.Salaries, opt => opt.MapFrom(src => src.Salaries))
                   .ForMember(dest => dest.Onboardings, opt => opt.MapFrom(src => src.Onboardings))
                   .ForMember(dest => dest.Promotions, opt => opt.MapFrom(src => src.Promotions))
                   .ForMember(dest => dest.Offboarding, opt => opt.MapFrom(src => src.Offboardings.FirstOrDefault()))
                   .ForMember(dest => dest.LeaveBalance, opt => opt.MapFrom(src => src.EmployeeLeaveBal));
               CreateMap<CreateEmployeeDto, EmployeePi>();
               CreateMap<UpdateEmployeeDto, EmployeePi>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               CreateMap<EmployeeContactUrgence, EmployeeContactUrgenceResponseDto>();
               CreateMap<EmployeeHealthStatus, EmployeeHealthStatusResponseDto>();
               CreateMap<EmployeeDoctorInfo, EmployeeDoctorResponseDto>()
                   .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address));
               CreateMap<EmployeeDependent, EmployeeDependentResponseDto>();
               CreateMap<EmployeeQualification, EmployeeQualificationResponseDto>();
               CreateMap<EmployeeExperience, EmployeeExperienceResponseDto>();
               CreateMap<EmployeeSalary, EmployeeSalaryResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => src.Employee != null ? $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}" : null));
               CreateMap<CreateEmployeeSalaryDto, EmployeeSalary>();
               // Nullable<T> -> T (DateTime, decimal) : la condition ForAllMembers
               // "srcMember != null" ne bloque pas correctement l'écrasement d'un champ
               // omis lors d'une mise à jour partielle, car AutoMapper convertit d'abord
               // Nullable<T> en default(T) pour les types valeur. On ignore donc ces
               // membres ici et on les applique manuellement dans BeforeUpdateAsync
               // (EmployeeSalaryService), en se basant sur .HasValue du DTO original.
               var salaryUpdateMap = CreateMap<UpdateEmployeeSalaryDto, EmployeeSalary>();
               salaryUpdateMap.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
               salaryUpdateMap.ForMember(dest => dest.EmpSalSdate, opt => opt.Ignore());
               salaryUpdateMap.ForMember(dest => dest.EmpSalAmount, opt => opt.Ignore());
               CreateMap<EmployeeOnboarding, EmployeeOnboardingResponseDto>();
               CreateMap<EmployeePromotion, EmployeePromotionResponseDto>()
                   .ForMember(dest => dest.FunctionName, opt => opt.MapFrom(src => src.Function.FuncName));
               CreateMap<EmployeeOffboarding, EmployeeOffboardingResponseDto>();
               CreateMap<EmployeeLeaveBal, EmployeeLeaveBalResponseDto>();

               // ============================================
               // EMPLOYEE LOAN
               // ============================================
               CreateMap<EmployeeLoan, EmployeeLoanResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => src.Employee != null ? $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}" : null))
                   .ForMember(dest => dest.SlName, opt => opt.MapFrom(src => src.SalaryLoan.SlName))
                   .ForMember(dest => dest.ActualBalance, opt => opt.MapFrom(src =>
                       src.LoanBalances != null ? src.EmpLnDebt - src.LoanBalances.Sum(b => b.AccrPmnt) : src.EmpLnDebt))
                   .ForMember(dest => dest.Balances, opt => opt.MapFrom(src => src.LoanBalances));
               CreateMap<CreateEmployeeLoanDto, EmployeeLoan>();
               // Voir commentaire sur UpdateEmployeeSalaryDto : membre nullable de type
               // valeur (decimal?) ignoré ici et appliqué manuellement dans
               // BeforeUpdateAsync (EmployeeLoanService).
               var loanUpdateMap = CreateMap<UpdateEmployeeLoanDto, EmployeeLoan>();
               loanUpdateMap.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
               loanUpdateMap.ForMember(dest => dest.EmpLnTlevy, opt => opt.Ignore());

               CreateMap<EmployeeLoanBalance, EmployeeLoanBalanceResponseDto>();

               // ============================================
               // EMPLOYEE LEAVE
               // ============================================
               CreateMap<EmployeeLeave, EmployeeLeaveResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}"))
                   .ForMember(dest => dest.LeaveName, opt => opt.MapFrom(src => src.Leave.LvName));
               CreateMap<CreateEmployeeLeaveDto, EmployeeLeave>();
               // Voir commentaire sur UpdateEmployeeSalaryDto : membres nullables de type
               // valeur (DateTime?) ignorés ici et appliqués manuellement dans
               // BeforeUpdateAsync (EmployeeLeaveService).
               var leaveUpdateMap = CreateMap<UpdateEmployeeLeaveDto, EmployeeLeave>();
               leaveUpdateMap.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
               leaveUpdateMap.ForMember(dest => dest.EmpLvSdate, opt => opt.Ignore());
               leaveUpdateMap.ForMember(dest => dest.EmpLvEdate, opt => opt.Ignore());

               // ============================================
               // EMPLOYEE ASSIGNMENT
               // ============================================
               CreateMap<EmployeeAssignment, EmployeeAssignmentResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}"))
                   .ForMember(dest => dest.StationName, opt => opt.MapFrom(src => src.Station.Sname));
               CreateMap<CreateEmployeeAssignmentDto, EmployeeAssignment>();
               // Voir commentaire sur UpdateEmployeeSalaryDto : membre nullable de type
               // valeur (DateTime?) ignoré ici et appliqué manuellement dans
               // BeforeUpdateAsync (EmployeeAssignmentService).
               var assignmentUpdateMap = CreateMap<UpdateEmployeeAssignmentDto, EmployeeAssignment>();
               assignmentUpdateMap.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
               assignmentUpdateMap.ForMember(dest => dest.AssDate, opt => opt.Ignore());

               // ============================================
               // EMPLOYEE SANCTION
               // ============================================
               CreateMap<EmployeeSanction, EmployeeSanctionResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}"))
                   .ForMember(dest => dest.SancName, opt => opt.MapFrom(src => src.Sanction.SancName));
               CreateMap<CreateEmployeeSanctionDto, EmployeeSanction>();
               // Voir commentaire sur UpdateEmployeeSalaryDto : membres nullables de type
               // valeur (DateTime?, decimal?) ignorés ici et appliqués manuellement dans
               // BeforeUpdateAsync (EmployeeSanctionService).
               var sanctionUpdateMap = CreateMap<UpdateEmployeeSanctionDto, EmployeeSanction>();
               sanctionUpdateMap.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
               sanctionUpdateMap.ForMember(dest => dest.EmpSancDate, opt => opt.Ignore());
               sanctionUpdateMap.ForMember(dest => dest.EmpSancValue, opt => opt.Ignore());

               // ============================================
               // EMPLOYEE SCHEDULE
               // ============================================
               CreateMap<EmployeeSchedule, EmployeeScheduleResponseDto>()
                   .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}"))
                   .ForMember(dest => dest.SchedAbrev, opt => opt.MapFrom(src => src.Schedule.SchedAbrev))
                   .ForMember(dest => dest.TotalHours, opt => opt.Ignore());

               // ============================================
               // EMPLOYEE WORKTIME
               // ============================================
               CreateMap<EmployeeWorktime, EmployeeWorktimeResponseDto>()
                   .ForMember(dest => dest.OvertimeHours, opt => opt.MapFrom(src => src.Overtimes.Sum(o => o.Hours)))
                   .ForMember(dest => dest.Overtimes, opt => opt.MapFrom(src => src.Overtimes.ToDictionary(o => o.OtAbrev, o => o.Hours)))
                   .ForMember(dest => dest.TotalHours, opt => opt.Ignore());

               // ============================================
               // PAYROLL
               // ============================================
               CreateMap<Payroll, PayrollResponseDto>()
                   .ForMember(dest => dest.Employees, opt => opt.MapFrom(src => src.EmployeePayrolls));
               CreateMap<CreatePayrollDto, Payroll>();
               CreateMap<UpdatePayrollDto, Payroll>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               CreateMap<EmployeePayrollLine, PayrollLineDto>();
               CreateMap<EmployeePayroll, EmployeePayrollResponseDto>()
                   .ForMember(dest => dest.EmpCode, opt => opt.MapFrom(src => src.EmpCode));

               // ============================================
               // INVENTORY - WEAPON
               // ============================================
               CreateMap<Weapon, WeaponResponseDto>();
               CreateMap<CreateWeaponDto, Weapon>();
               CreateMap<UpdateWeaponDto, Weapon>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - MUNITION
               // ============================================
               CreateMap<Munition, MunitionResponseDto>();
               CreateMap<CreateMunitionDto, Munition>();
               CreateMap<UpdateMunitionDto, Munition>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - EQUIPMENT
               // ============================================
               CreateMap<Equipment, EquipmentResponseDto>();
               CreateMap<CreateEquipmentDto, Equipment>();
               CreateMap<UpdateEquipmentDto, Equipment>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - VEHICLE
               // ============================================
               CreateMap<Vehicle, VehicleResponseDto>();
               CreateMap<CreateVehicleDto, Vehicle>();
               CreateMap<UpdateVehicleDto, Vehicle>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - MATERIAL
               // ============================================
               CreateMap<Material, MaterialResponseDto>();
               CreateMap<CreateMaterialDto, Material>();
               CreateMap<UpdateMaterialDto, Material>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - STOCK ENTRY
               // ============================================
               CreateMap<StockEntry, StockEntryResponseDto>();
               CreateMap<CreateStockEntryDto, StockEntry>();
               CreateMap<UpdateStockEntryDto, StockEntry>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // INVENTORY - STOCK OUT
               // ============================================
               CreateMap<StockOut, StockOutResponseDto>();
               CreateMap<CreateStockOutDto, StockOut>();
               CreateMap<UpdateStockOutDto, StockOut>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

               // ============================================
               // REFERENCE
               // ============================================
               CreateMap<ReferenceLink, ReferenceLinkResponseDto>()
                   .ForMember(dest => dest.EmpName, opt => opt.MapFrom(src =>
                       src.Employee != null ? $"{src.Employee.EmpFirstname} {src.Employee.EmpLastname}" : null))
                   .ForMember(dest => dest.ApName, opt => opt.MapFrom(src =>
                       src.Applicant != null ? $"{src.Applicant.ApFirstname} {src.Applicant.ApLastname}" : null))
                   .ForMember(dest => dest.TrefName, opt => opt.MapFrom(src =>
                       src.ThirdReference != null ? src.ThirdReference.RefFullname : null))
                   .ForMember(dest => dest.TrefTitle, opt => opt.MapFrom(src =>
                       src.ThirdReference != null ? src.ThirdReference.RefTitle : null))
                   .ForMember(dest => dest.TrefOrganization, opt => opt.MapFrom(src =>
                       src.ThirdReference != null ? src.ThirdReference.RefOrganizations : null))
                   .ForMember(dest => dest.TrefPhone, opt => opt.MapFrom(src =>
                       src.ThirdReference != null ? src.ThirdReference.RefPhone : null))
                   .ForMember(dest => dest.TrefEmail, opt => opt.MapFrom(src =>
                       src.ThirdReference != null ? src.ThirdReference.RefEmail : null));

               CreateMap<ThirdReference, ThirdReferenceResponseDto>()
                   .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address));
               CreateMap<CreateThirdReferenceDto, ThirdReference>();
               CreateMap<UpdateThirdReferenceDto, ThirdReference>()
                   .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
          }
     }
}