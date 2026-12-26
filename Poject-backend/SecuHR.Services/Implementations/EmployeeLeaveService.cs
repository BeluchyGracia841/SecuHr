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
     public class EmployeeLeaveService : BaseService<EmployeeLeave, CreateEmployeeLeaveDto, UpdateEmployeeLeaveDto, EmployeeLeaveResponseDto>, IEmployeeLeaveService
     {
          private readonly ILeaveService _leaveService;

          public EmployeeLeaveService(
              SecurHRDbContext context,
              IMapper mapper,
              ILeaveService leaveService) : base(context, mapper)
          {
               _leaveService = leaveService;
          }

          /// <summary>Liste de tous les employés, avec recherche par nom ou code.</summary>
          public override Task<PagedResultDto<EmployeeLeaveResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.Include(x => x.Employee).Include(x => x.Leave).AsQueryable();
               if (!string.IsNullOrWhiteSpace(search))
                    query = query.Where(x => x.EmpCode.Contains(search) ||
                         (x.Employee.EmpFirstname + " " + x.Employee.EmpLastname + " " + x.Employee.EmpFirstname).Contains(search));
               if (!string.IsNullOrWhiteSpace(filter))
                    query = query.Where(x => x.Status == filter);
               return PageAsync(query.OrderByDescending(x => x.EmpLvSdate).ThenBy(x => x.EmpCode), page, pageSize);
          }

          public async Task<PagedResultDto<EmployeeLeaveResponseDto>> GetLeavesForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(l => l.Leave)
                   .Include(l => l.Employee)
                   .Where(l => l.EmpCode == empCode)
                   .OrderByDescending(l => l.EmpLvSdate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeLeaveResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeLeaveResponseDto>>(items)
               };
          }

          public async Task<EmployeeLeaveBalResponseDto> GetLeaveBalanceForEmployeeAsync(string empCode)
          {
               // Recalculé à la lecture : l'allocation augmente chaque mois.
               await UpdateLeaveBalanceAsync(empCode);
               return _mapper.Map<EmployeeLeaveBalResponseDto>(
                    await _context.EmployeeLeaveBals.FirstAsync(b => b.EmpCode == empCode));
          }

          public async Task<bool> RequestLeaveAsync(string empCode, CreateEmployeeLeaveDto leaveDto)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode && e.EmpStatus == "Actif");

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");

               // Vérifier la balance de congé
               var balance = await GetLeaveBalanceForEmployeeAsync(empCode);
               var duration = (leaveDto.EmpLvEdate - leaveDto.EmpLvSdate).Days + 1;

               if (duration > balance.EmpLvBal)
                    throw new InvalidOperationException("Solde de congé insuffisant.");

               // Vérifier si le type de congé existe
               var leaveType = await _context.Leaves
                   .FirstOrDefaultAsync(l => l.LvCode == leaveDto.LeaveCode);

               if (leaveType == null)
                    throw new KeyNotFoundException("Type de congé non trouvé.");

               // Créer la demande
               var leave = new EmployeeLeave
               {
                    EmpCode = empCode,
                    LeaveCode = leaveDto.LeaveCode,
                    EmpLvSdate = leaveDto.EmpLvSdate,
                    EmpLvEdate = leaveDto.EmpLvEdate,
                    EmpLvDuration = duration,
                    Status = "Soumis",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _dbSet.AddAsync(leave);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ApproveLeaveAsync(int leaveCode)
          {
               var leave = await _dbSet
                   .Include(l => l.Leave)
                   .FirstOrDefaultAsync(l => l.EmpLvCode == leaveCode);

               if (leave == null)
                    return false;

               if (leave.Status != "Soumis")
                    throw new InvalidOperationException("Seul un congé soumis peut être approuvé.");

               // Seuls les congés cumulables puisent dans le solde.
               if (leave.Leave.LvCumulent > 0)
               {
                    await UpdateLeaveBalanceAsync(leave.EmpCode);
                    var balance = await GetLeaveBalanceForEmployeeAsync(leave.EmpCode);
                    if (leave.EmpLvDuration > balance.EmpLvBal)
                         throw new InvalidOperationException($"Solde de congé insuffisant : {balance.EmpLvBal:0.##} jour(s).");
               }

               // Mettre à jour le statut
               leave.Status = "Approuvé";
               leave.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();
               await UpdateLeaveBalanceAsync(leave.EmpCode);

               return true;
          }

          public async Task<bool> RejectLeaveAsync(int leaveCode, string reason)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.EmpLvCode == leaveCode);

               if (leave == null)
                    return false;

               if (leave.Status != "Soumis")
                    throw new InvalidOperationException("Seul un congé soumis peut être rejeté.");

               leave.Status = "Rejeté";
               leave.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> CancelLeaveAsync(int leaveCode)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.EmpLvCode == leaveCode);

               if (leave == null)
                    return false;

               if (leave.Status == "Pris")
                    throw new InvalidOperationException("Un congé déjà pris ne peut pas être annulé.");

               leave.Status = "Rejeté";
               leave.UpdatedAt = DateTime.UtcNow;

               // Restaurer la balance
               await UpdateLeaveBalanceAsync(leave.EmpCode);

               await _context.SaveChangesAsync();

               return true;
          }

          /// <summary>
          /// lv_duration / 12 par mois travaillé depuis le dernier anniversaire de
          /// remise à zéro, qui revient toutes les lv_cumul années.
          /// </summary>
          public async Task<decimal> CalculateLeaveAllocationAsync(string empCode)
          {
               var employee = await _context.EmployeePis.FirstOrDefaultAsync(e => e.EmpCode == empCode)
                    ?? throw new KeyNotFoundException("Employé non trouvé.");
               if (employee.EmpStatus == "Inactif") return 0;

               var types = await _context.Leaves.Where(l => l.LvCumulent > 0).ToListAsync();
               return Math.Round(types.Sum(l =>
                    l.LvDuration / 12m * MonthsBetween(PeriodStart(employee.EmpHiringDate, l.LvCumulent), DateTime.Today)), 2);
          }

          private static int MonthsBetween(DateTime from, DateTime to) =>
               Math.Max(0, (to.Year - from.Year) * 12 + to.Month - from.Month - (to.Day < from.Day ? 1 : 0));

          private static DateTime PeriodStart(DateTime hired, int cumulativeYears)
          {
               var years = MonthsBetween(hired, DateTime.Today) / 12;
               return hired.Date.AddYears(years / cumulativeYears * cumulativeYears);
          }

          public async Task<bool> UpdateLeaveBalanceAsync(string empCode)
          {
               var balance = await _context.EmployeeLeaveBals
                   .FirstOrDefaultAsync(b => b.EmpCode == empCode);

               if (balance == null)
               {
                    var employeeExists = await _context.EmployeePis
                        .AnyAsync(e => e.EmpCode == empCode);

                    if (!employeeExists)
                         throw new KeyNotFoundException($"Employé '{empCode}' non trouvé.");

                    balance = new EmployeeLeaveBal
                    {
                         EmpCode = empCode,
                         EmpLvAlloc = 0,
                         EmpEffecLv = "Actif",
                         EmpLvCons = 0,
                         EmpLvBal = 0,
                         EmpLeaveStatus = "Actif",
                         CreatedAt = DateTime.UtcNow,
                         UpdatedAt = DateTime.UtcNow
                    };
                    await _context.EmployeeLeaveBals.AddAsync(balance);
               }

               // Un congé approuvé dont la date de fin est passée a été pris.
               await _dbSet.Where(l => l.EmpCode == empCode && l.Status == "Approuvé" && l.EmpLvEdate < DateTime.Today)
                    .ExecuteUpdateAsync(l => l.SetProperty(x => x.Status, "Pris"));

               var employee = await _context.EmployeePis.FirstAsync(e => e.EmpCode == empCode);
               var allocation = await CalculateLeaveAllocationAsync(empCode);

               var taken = 0;
               var resetRecently = false;
               foreach (var type in await _context.Leaves.Where(l => l.LvCumulent > 0).ToListAsync())
               {
                    var start = PeriodStart(employee.EmpHiringDate, type.LvCumulent);
                    resetRecently |= start > employee.EmpHiringDate.Date && (DateTime.Today - start).Days < 30;
                    taken += await _dbSet
                         .Where(l => l.EmpCode == empCode && l.LeaveCode == type.LvCode && l.EmpLvSdate >= start &&
                                     (l.Status == "Approuvé" || l.Status == "Pris"))
                         .SumAsync(l => l.EmpLvDuration);
               }

               var active = employee.EmpStatus != "Inactif";
               balance.EmpLeaveStatus = active ? "Actif" : "Inactif";
               // Inactif pendant les 30 jours qui suivent l'anniversaire de remise à zéro.
               balance.EmpEffecLv = active && !resetRecently ? "Actif" : "Inactif";
               balance.EmpLvAlloc = allocation;
               balance.EmpLvCons = active ? taken : 0;
               balance.EmpLvBal = balance.EmpLvAlloc - balance.EmpLvCons;
               balance.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<PagedResultDto<EmployeeLeaveResponseDto>> GetPendingLeavesAsync(int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Include(l => l.Leave)
                   .Include(l => l.Employee)
                   .Where(l => l.Status == "Soumis")
                   .OrderBy(l => l.EmpLvSdate);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<EmployeeLeaveResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<EmployeeLeaveResponseDto>>(items)
               };
          }

          public async Task<int> GetEmployeesOnLeaveAsync(DateTime date)
          {
               var count = await _dbSet
                   .CountAsync(l => l.EmpLvSdate <= date && l.EmpLvEdate >= date && (l.Status == "Approuvé" || l.Status == "Pris"));

               return count;
          }

          protected override async Task BeforeCreateAsync(EmployeeLeave entity, CreateEmployeeLeaveDto createDto)
          {
               if (!await _context.EmployeePis.AnyAsync(e => e.EmpCode == entity.EmpCode && e.EmpStatus == "Actif"))
                    throw new KeyNotFoundException("Employé non trouvé ou inactif.");
               if (!await _context.Leaves.AnyAsync(l => l.LvCode == entity.LeaveCode))
                    throw new KeyNotFoundException("Type de congé non trouvé.");

               entity.Status = "Soumis";
               await CheckPeriodAsync(entity);
          }

          private async Task CheckPeriodAsync(EmployeeLeave entity)
          {
               if (entity.EmpLvSdate.Date > entity.EmpLvEdate.Date)
                    throw new InvalidOperationException("La date de début doit précéder la date de fin.");

               entity.EmpLvDuration = (entity.EmpLvEdate.Date - entity.EmpLvSdate.Date).Days + 1;

               if (await _dbSet.AnyAsync(l => l.EmpLvCode != entity.EmpLvCode && l.EmpCode == entity.EmpCode && l.Status != "Rejeté" &&
                                              l.EmpLvSdate <= entity.EmpLvEdate && l.EmpLvEdate >= entity.EmpLvSdate))
                    throw new InvalidOperationException("Un congé existe déjà pour cette période.");
          }

          // Les dates sont appliquées à la main : AutoMapper ne distingue pas une date
          // omise d'une date vide. Le statut se change par Approuve / Rejette.
          protected override async Task BeforeUpdateAsync(EmployeeLeave entity, UpdateEmployeeLeaveDto updateDto)
          {
               entity.Status = _context.Entry(entity).OriginalValues.GetValue<string>(nameof(entity.Status));
               if (entity.Status != "Soumis")
                    throw new InvalidOperationException("Seul un congé soumis peut être modifié.");

               if (updateDto.EmpLvSdate.HasValue) entity.EmpLvSdate = updateDto.EmpLvSdate.Value;
               if (updateDto.EmpLvEdate.HasValue) entity.EmpLvEdate = updateDto.EmpLvEdate.Value;
               await CheckPeriodAsync(entity);
          }
     }
}