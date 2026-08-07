using SecurHR.Core.DTOs.Responses;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces
{
     /// <summary>
     /// Interface de base pour tous les services CRUD
     /// </summary>
     /// <typeparam name="TCreateDto">DTO de création</typeparam>
     /// <typeparam name="TUpdateDto">DTO de mise à jour</typeparam>
     /// <typeparam name="TResponseDto">DTO de réponse</typeparam>
     public interface IBaseService<TCreateDto, TUpdateDto, TResponseDto>
         where TCreateDto : class
         where TUpdateDto : class
         where TResponseDto : class
     {
          Task<PagedResultDto<TResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "");
          Task<TResponseDto> GetByIdAsync(object id);
          Task<TResponseDto> CreateAsync(TCreateDto createDto);
          Task<TResponseDto> UpdateAsync(object id, TUpdateDto updateDto);
          Task<bool> DeleteAsync(object id);
          Task<bool> ExistsAsync(object id);
     }
}