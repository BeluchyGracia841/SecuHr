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
     public class AddressService : BaseService<Address, CreateAddressDto, UpdateAddressDto, AddressResponseDto>, IAddressService
     {
          public AddressService(SecurHRDbContext context, IMapper mapper) : base(context, mapper)
          {
          }

          public async Task<AddressResponseDto> GetAddressByCategoryAsync(string category)
          {
               var address = await _dbSet
                   .FirstOrDefaultAsync(a => a.Category == category);

               if (address == null)
                    throw new KeyNotFoundException($"Aucune adresse trouvée pour la catégorie '{category}'.");

               return _mapper.Map<AddressResponseDto>(address);
          }

          public async Task<string> GetCompleteAddressAsync(int addressCode)
          {
               var address = await _dbSet.FindAsync(addressCode);
               if (address == null)
                    throw new KeyNotFoundException("Adresse non trouvée.");

               return address.CompleteAddress;
          }

          public async Task<bool> IsAddressInUseAsync(int addressCode)
          {
               var isUsed = await _context.Stations
                   .AnyAsync(s => s.SaddressCode == addressCode);

               if (!isUsed)
               {
                    isUsed = await _context.EmployeePis
                        .AnyAsync(e => e.AddressCode == addressCode);
               }

               if (!isUsed)
               {
                    isUsed = await _context.ThirdReferences
                        .AnyAsync(t => t.AddressCode == addressCode);
               }

               return isUsed;
          }

          public async Task<PagedResultDto<AddressResponseDto>> GetAddressesByCityAsync(string city, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(a => a.City.Contains(city));

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<AddressResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<AddressResponseDto>>(items)
               };
          }

          public async Task<PagedResultDto<AddressResponseDto>> GetAddressesByCountryAsync(string country, int page = 1, int pageSize = 10)
          {
               var query = _dbSet
                   .Where(a => a.Country == country);

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<AddressResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<AddressResponseDto>>(items)
               };
          }

          protected override async Task BeforeCreateAsync(Address entity, CreateAddressDto createDto)
          {
               // Construire l'adresse complète
               entity.CompleteAddress = $"{entity.Number} {entity.Street1}";
               if (!string.IsNullOrEmpty(entity.Street2))
                    entity.CompleteAddress += $", {entity.Street2}";
               entity.CompleteAddress += $", {entity.City}, {entity.State}, {entity.Country}";
          }

          protected override async Task AfterCreateAsync(Address entity, CreateAddressDto createDto)
          {
               // L'adresse complète a déjà été construite dans BeforeCreate
               await Task.CompletedTask;
          }
     }
}