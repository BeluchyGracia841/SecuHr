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
               var balance = await _context.EmployeeLeaveBals
                   .FirstOrDefaultAsync(b => b.EmpCode == empCode);

               if (balance == null)
               {
                    // The row below carries a foreign key to employee_pi, so an
                    // unknown code has to be reported as such: without this check the
                    // insert fails on the constraint and the caller only sees
                    // "An error occurred while saving the entity changes".
                    var employeeExists = await _context.EmployeePis
                        .AnyAsync(e => e.EmpCode == empCode);

                    if (!employeeExists)
                         throw new KeyNotFoundException($"Employé '{empCode}' non trouvé.");

                    // Créer une nouvelle balance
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
                    await _context.SaveChangesAsync();
               }

               return _mapper.Map<EmployeeLeaveBalResponseDto>(balance);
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

               // Mettre à jour le statut
               leave.Status = "Approuvé";
               leave.UpdatedAt = DateTime.UtcNow;

               // Mettre à jour la balance
               await UpdateLeaveBalanceAsync(leave.EmpCode);

               await _context.SaveChangesAsync();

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

          public async Task<decimal> CalculateLeaveAllocationAsync(string empCode)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               // Calculer les mois travaillés
               var monthsWorked = (int)Math.Floor((DateTime.UtcNow - employee.EmpHiringDate).Days / 30.4);

               // Allouer les congés pour chaque type
               var leaves = await _context.Leaves.ToListAsync();
               var totalAllocation = 0m;

               foreach (var leave in leaves)
               {
                    if (leave.LvCumulent > 0)
                    {
                         var allocation = await _leaveService.CalculateLeaveAllocationAsync(leave.LvCode, monthsWorked);
                         totalAllocation += allocation;
                    }
               }

               return totalAllocation;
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

               // Calculer l'allocation
               var allocation = await CalculateLeaveAllocationAsync(empCode);
               balance.EmpLvAlloc = allocation;

               // Calculer les congés pris
               var leavesTaken = await _dbSet
                   .Where(l => l.EmpCode == empCode && (l.Status == "Approuvé" || l.Status == "Pris"))
                   .SumAsync(l => l.EmpLvDuration);

               balance.EmpLvCons = leavesTaken;
               balance.EmpLvBal = allocation - leavesTaken;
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
                   .CountAsync(l => l.EmpLvSdate <= date && l.EmpLvEdate >= date && l.Status == "Approuvé");

               return count;
          }

          protected override async Task BeforeCreateAsync(EmployeeLeave entity, CreateEmployeeLeaveDto createDto)
          {
               // Vérifier les dates
               if (entity.EmpLvSdate >= entity.EmpLvEdate)
                    throw new InvalidOperationException("La date de début doit être antérieure à la date de fin.");

               // Calculer la durée (EmpLvDuration n'est pas fourni par le DTO de création,
               // seule RequestLeaveAsync le faisait jusqu'ici ; la route CRUD standard
               // (POST /EmployeeLeave) doit aussi le calculer).
               entity.EmpLvDuration = (entity.EmpLvEdate - entity.EmpLvSdate).Days + 1;

               // Vérifier les conflits avec d'autres congés
               var conflict = await _dbSet
                   .AnyAsync(l => l.EmpCode == entity.EmpCode &&
                                  l.Status != "Rejeté" &&
                                  ((l.EmpLvSdate <= entity.EmpLvEdate && l.EmpLvEdate >= entity.EmpLvSdate)));

               if (conflict)
                    throw new InvalidOperationException("Un congé existe déjà pour cette période.");
          }

          // EmpLvSdate/EmpLvEdate sont ignorés par AutoMapper dans UpdateEmployeeLeaveDto ->
          // EmployeeLeave (voir MappingProfile) car la conversion Nullable<T> -> T empêche
          // la condition ForAllMembers de détecter correctement une valeur omise. On les
          // applique donc ici manuellement, à partir du DTO original (non muté).
          protected override Task BeforeUpdateAsync(EmployeeLeave entity, UpdateEmployeeLeaveDto updateDto)
          {
               if (updateDto.EmpLvSdate.HasValue)
                    entity.EmpLvSdate = updateDto.EmpLvSdate.Value;

               if (updateDto.EmpLvEdate.HasValue)
                    entity.EmpLvEdate = updateDto.EmpLvEdate.Value;

               return Task.CompletedTask;
          }
     }
}