using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des entrées de stock
     /// </summary>
     public interface IStockEntryService : IBaseService<CreateStockEntryDto, UpdateStockEntryDto, StockEntryResponseDto>
     {
          Task<PagedResultDto<StockEntryResponseDto>> GetStockEntriesByCategoryAsync(string category, int page = 1, int pageSize = 10);
          Task<PagedResultDto<StockEntryResponseDto>> GetStockEntriesByDateRangeAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<int> GetTotalStockEntriesByCategoryAsync(string category);
          Task<StockEntryResponseDto> GetLatestStockEntryByCategoryAsync(string category);
          Task<bool> ValidateStockEntryAsync(int steCode);
          Task<int> GetStockQuantityForItemAsync(string category, string description);
     }
}