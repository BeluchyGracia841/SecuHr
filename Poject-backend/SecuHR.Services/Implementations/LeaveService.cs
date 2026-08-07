using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using SecurHR.Data;
namespace SecurHR.Services.Implementations
{
     public class LeaveService : BaseService<Leave, CreateLeaveDto, UpdateLeaveDto, LeaveResponseDto>, ILeaveService
     {
          public LeaveService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<LeaveResponseDto> GetLeaveByNameAsync(string name)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.LvName == name);

               if (leave == null)
                    throw new KeyNotFoundException($"Le congé '{name}' n'existe pas.");

               return _mapper.Map<LeaveResponseDto>(leave);
          }

          public async Task<PagedResultDto<LeaveResponseDto>> GetLeavesByPaymentTermAsync(string pmtTerm, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(l => l.LvPmtTerm == pmtTerm);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<LeaveResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<LeaveResponseDto>>(items)
               };
          }

          public async Task<int> GetMaxLeaveDurationAsync(string leaveCode)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.LvCode == leaveCode);

               if (leave == null)
                    throw new KeyNotFoundException("Type de congé non trouvé.");

               return leave.LvDuration;
          }

          public async Task<bool> IsLeavePaidAsync(string leaveCode)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.LvCode == leaveCode);

               if (leave == null)
                    throw new KeyNotFoundException("Type de congé non trouvé.");

               return leave.LvPmtTerm == "Payé";
          }

          public async Task<decimal> CalculateLeaveAllocationAsync(string leaveCode, int monthsWorked)
          {
               var leave = await _dbSet
                   .FirstOrDefaultAsync(l => l.LvCode == leaveCode);

               if (leave == null)
                    throw new KeyNotFoundException("Type de congé non trouvé.");

               if (leave.LvCumulent == 0)
                    return 0;

               // Calculer les jours de congé accumulés
               // Exemple: 30 jours / 12 mois = 2.5 jours par mois
               decimal daysPerMonth = leave.LvDuration / (decimal)leave.LvCumulent;
               return Math.Round(daysPerMonth * monthsWorked, 2);
          }

          protected override async Task BeforeCreateAsync(Leave entity, CreateLeaveDto createDto)
          {
               var exists = await IsDuplicateAsync(l => l.LvName == createDto.LvName);
               if (exists)
                    throw new InvalidOperationException("Un congé avec ce nom existe déjà.");

               var existsCode = await IsDuplicateAsync(l => l.LvCode == createDto.LvCode);
               if (existsCode)
                    throw new InvalidOperationException("Un congé avec ce code existe déjà.");
          }
     }
}