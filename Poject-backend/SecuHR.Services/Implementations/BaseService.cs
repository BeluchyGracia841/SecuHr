using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using SecurHR.Core.Models;
using SecurHR.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace SecurHR.Services.Implementations
{
     /// <summary>
     /// Implémentation générique des opérations CRUD de base
     /// </summary>
     public abstract class BaseService<TEntity, TCreateDto, TUpdateDto, TResponseDto> : IBaseService<TCreateDto, TUpdateDto, TResponseDto>
         where TEntity : BaseEntity, new()
         where TCreateDto : class
         where TUpdateDto : class
         where TResponseDto : class
     {
          protected readonly SecurHRDbContext _context;
          protected readonly IMapper _mapper;
          protected readonly DbSet<TEntity> _dbSet;

          protected BaseService(SecurHRDbContext context, IMapper mapper)
          {
               _context = context;
               _mapper = mapper;
               _dbSet = context.Set<TEntity>();
          }

          public virtual async Task<PagedResultDto<TResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _dbSet.AsQueryable();

               // Appliquer le filtre si fourni
               if (!string.IsNullOrEmpty(filter))
               {
                    query = ApplyFilter(query, filter);
               }

               // Appliquer la recherche si fournie
               if (!string.IsNullOrEmpty(search))
               {
                    query = ApplySearch(query, search);
               }

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<TResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<List<TResponseDto>>(items)
               };
          }

          public virtual async Task<TResponseDto> GetByIdAsync(object id)
          {
               var entity = await _dbSet.FindAsync(id);
               if (entity == null)
                    throw new KeyNotFoundException($"L'entité avec l'ID {id} n'existe pas.");

               return _mapper.Map<TResponseDto>(entity);
          }

          public virtual async Task<TResponseDto> CreateAsync(TCreateDto createDto)
          {
               var entity = _mapper.Map<TEntity>(createDto);
               entity.CreatedAt = DateTime.UtcNow;
               entity.UpdatedAt = DateTime.UtcNow;

               // Validation personnalisée avant la création
               await BeforeCreateAsync(entity, createDto);

               await _dbSet.AddAsync(entity);
               await _context.SaveChangesAsync();

               // Après la création
               await AfterCreateAsync(entity, createDto);

               return _mapper.Map<TResponseDto>(entity);
          }

          public virtual async Task<TResponseDto> UpdateAsync(object id, TUpdateDto updateDto)
          {
               var entity = await _dbSet.FindAsync(id);
               if (entity == null)
                    throw new KeyNotFoundException($"L'entité avec l'ID {id} n'existe pas.");

               // Mapper les valeurs de mise à jour
               _mapper.Map(updateDto, entity);
               entity.UpdatedAt = DateTime.UtcNow;

               // Validation personnalisée avant la mise à jour
               await BeforeUpdateAsync(entity, updateDto);

               // Pas de _dbSet.Update(entity) ici : l'entité est déjà suivie par le
               // change tracker (chargée via FindAsync sur ce même contexte), qui
               // détecte automatiquement les mutations en place. Appeler Update()
               // marque explicitement TOUTE l'entité (y compris la clé primaire)
               // comme modifiée, ce qu'EF Core refuse pour une clé générée en
               // identité ("part of a key and so cannot be modified").
               await _context.SaveChangesAsync();

               // Après la mise à jour
               await AfterUpdateAsync(entity, updateDto);

               return _mapper.Map<TResponseDto>(entity);
          }

          public virtual async Task<bool> DeleteAsync(object id)
          {
               var entity = await _dbSet.FindAsync(id);
               if (entity == null)
                    return false;

               // Validation personnalisée avant la suppression
               await BeforeDeleteAsync(entity);

               _dbSet.Remove(entity);
               await _context.SaveChangesAsync();

               // Après la suppression
               await AfterDeleteAsync(entity);

               return true;
          }

          public virtual async Task<bool> ExistsAsync(object id)
          {
               return await _dbSet.FindAsync(id) != null;
          }

          // Méthodes virtuelles pour permettre la personnalisation
          protected virtual IQueryable<TEntity> ApplyFilter(IQueryable<TEntity> query, string filter)
          {
               return query; // À surcharger dans les classes dérivées
          }

          protected virtual IQueryable<TEntity> ApplySearch(IQueryable<TEntity> query, string search)
          {
               return query; // À surcharger dans les classes dérivées
          }

          protected virtual Task BeforeCreateAsync(TEntity entity, TCreateDto createDto)
          {
               return Task.CompletedTask;
          }

          protected virtual Task AfterCreateAsync(TEntity entity, TCreateDto createDto)
          {
               return Task.CompletedTask;
          }

          protected virtual Task BeforeUpdateAsync(TEntity entity, TUpdateDto updateDto)
          {
               return Task.CompletedTask;
          }

          protected virtual Task AfterUpdateAsync(TEntity entity, TUpdateDto updateDto)
          {
               return Task.CompletedTask;
          }

          protected virtual Task BeforeDeleteAsync(TEntity entity)
          {
               return Task.CompletedTask;
          }

          protected virtual Task AfterDeleteAsync(TEntity entity)
          {
               return Task.CompletedTask;
          }

          // ✅ Méthode utilitaire pour vérifier les doublons - Version corrigée
          protected async Task<bool> IsDuplicateAsync(Expression<Func<TEntity, bool>> predicate)
          {
               return await _dbSet.AnyAsync(predicate);
          }

          // ✅ Méthode utilitaire alternative avec type explicite
          protected async Task<bool> IsDuplicateAsync<T>(Expression<Func<T, bool>> predicate) where T : class
          {
               return await _context.Set<T>().AnyAsync(predicate);
          }
     }
}