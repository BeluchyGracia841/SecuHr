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
     public class ReferenceService : IReferenceService
     {
          private readonly SecurHRDbContext _context;
          private readonly IMapper _mapper;

          public ReferenceService(SecurHRDbContext context, IMapper mapper)
          {
               _context = context;
               _mapper = mapper;
          }

          public async Task<PagedResultDto<ReferenceLinkResponseDto>> GetReferencesForEmployeeAsync(string empCode, int page = 1, int pageSize = 10)
          {
               var query = _context.ReferenceLinks
                   .Include(rl => rl.ThirdReference)
                   .Include(rl => rl.Employee)
                   .Where(rl => rl.EmpCode == empCode)
                   .OrderBy(rl => rl.CreatedAt);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<ReferenceLinkResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<ReferenceLinkResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<ReferenceLinkResponseDto>> GetReferencesForApplicantAsync(string apCode, int page = 1, int pageSize = 10)
          {
               var query = _context.ReferenceLinks
                   .Include(rl => rl.ThirdReference)
                   .Include(rl => rl.Applicant)
                   .Where(rl => rl.ApCode == apCode)
                   .OrderBy(rl => rl.CreatedAt);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<ReferenceLinkResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<ReferenceLinkResponseDto>>(items)
               };
          }

          public async Task<ThirdReferenceResponseDto> AddThirdReferenceAsync(CreateThirdReferenceDto referenceDto)
          {
               // Vérifier si la référence existe déjà
               var existing = await _context.ThirdReferences
                   .FirstOrDefaultAsync(t => t.RefFullname == referenceDto.RefFullname &&
                                            t.RefOrganizations == referenceDto.RefOrganizations);

               if (existing != null)
                    throw new InvalidOperationException("Cette référence existe déjà.");

               var reference = new ThirdReference
               {
                    RefFullname = referenceDto.RefFullname,
                    RefTitle = referenceDto.RefTitle,
                    RefOrganizations = referenceDto.RefOrganizations,
                    RefEmail = referenceDto.RefEmail,
                    RefPhone = referenceDto.RefPhone,
                    AddressCode = referenceDto.AddressCode,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.ThirdReferences.AddAsync(reference);
               await _context.SaveChangesAsync();

               // Returns the saved entity: the caller needs the generated TrefCode to
               // link the reference to an applicant or an employee right after.
               return _mapper.Map<ThirdReferenceResponseDto>(reference);
          }

          public async Task<bool> AddReferenceToEmployeeAsync(string empCode, int trefCode)
          {
               var employee = await _context.EmployeePis
                   .FirstOrDefaultAsync(e => e.EmpCode == empCode);

               if (employee == null)
                    throw new KeyNotFoundException("Employé non trouvé.");

               var reference = await _context.ThirdReferences
                   .FindAsync(trefCode);

               if (reference == null)
                    throw new KeyNotFoundException("Référence non trouvée.");

               // Vérifier si le lien existe déjà
               var existingLink = await _context.ReferenceLinks
                   .FirstOrDefaultAsync(rl => rl.EmpCode == empCode && rl.TrefCode == trefCode);

               if (existingLink != null)
                    throw new InvalidOperationException("Cette référence est déjà liée à l'employé.");

               var link = new ReferenceLink
               {
                    EmpCode = empCode,
                    TrefCode = trefCode,
                    CreatedAt = DateTime.UtcNow
               };

               await _context.ReferenceLinks.AddAsync(link);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> AddReferenceToApplicantAsync(string apCode, int trefCode)
          {
               var applicant = await _context.Applicants
                   .FirstOrDefaultAsync(a => a.ApCode == apCode);

               if (applicant == null)
                    throw new KeyNotFoundException("Aspirant non trouvé.");

               var reference = await _context.ThirdReferences
                   .FindAsync(trefCode);

               if (reference == null)
                    throw new KeyNotFoundException("Référence non trouvée.");

               // Vérifier si le lien existe déjà
               var existingLink = await _context.ReferenceLinks
                   .FirstOrDefaultAsync(rl => rl.ApCode == apCode && rl.TrefCode == trefCode);

               if (existingLink != null)
                    throw new InvalidOperationException("Cette référence est déjà liée à l'aspirant.");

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

          public async Task<bool> RemoveReferenceAsync(int referenceCode)
          {
               var link = await _context.ReferenceLinks
                   .FindAsync(referenceCode);

               if (link == null)
                    return false;

               _context.ReferenceLinks.Remove(link);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UpdateThirdReferenceAsync(int trefCode, UpdateThirdReferenceDto referenceDto)
          {
               var reference = await _context.ThirdReferences
                   .FindAsync(trefCode);

               if (reference == null)
                    return false;

               reference.RefFullname = referenceDto.RefFullname ?? reference.RefFullname;
               reference.RefTitle = referenceDto.RefTitle ?? reference.RefTitle;
               reference.RefOrganizations = referenceDto.RefOrganizations ?? reference.RefOrganizations;
               reference.RefEmail = referenceDto.RefEmail ?? reference.RefEmail;
               reference.RefPhone = referenceDto.RefPhone ?? reference.RefPhone;
               reference.AddressCode = referenceDto.AddressCode ?? reference.AddressCode;
               reference.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<PagedResultDto<ThirdReferenceResponseDto>> GetAllThirdReferencesAsync(int page = 1, int pageSize = 10)
          {
               var query = _context.ThirdReferences
                   .Include(t => t.Address)
                   .OrderBy(t => t.RefFullname);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               var result = new List<ThirdReferenceResponseDto>();
               foreach (var item in items)
               {
                    var dto = _mapper.Map<ThirdReferenceResponseDto>(item);
                    // Compter les références utilisées
                    dto.ReferenceCount = await _context.ReferenceLinks
                        .CountAsync(rl => rl.TrefCode == item.TrefCode);
                    result.Add(dto);
               }

               return new PagedResultDto<ThirdReferenceResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = result
               };
          }

          public async Task<ThirdReferenceResponseDto> GetThirdReferenceByIdAsync(int trefCode)
          {
               var reference = await _context.ThirdReferences
                   .Include(t => t.Address)
                   .FirstOrDefaultAsync(t => t.TrefCode == trefCode);

               if (reference == null)
                    throw new KeyNotFoundException($"Référence {trefCode} non trouvée.");

               var dto = _mapper.Map<ThirdReferenceResponseDto>(reference);
               dto.ReferenceCount = await _context.ReferenceLinks
                   .CountAsync(rl => rl.TrefCode == trefCode);

               return dto;
          }
     }
}