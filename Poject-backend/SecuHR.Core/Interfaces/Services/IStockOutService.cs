using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des sorties de stock
     /// </summary>
     public interface IStockOutService : IBaseService<CreateStockOutDto, UpdateStockOutDto, StockOutResponseDto>
     {
          Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByCategoryAsync(string category, int page = 1, int pageSize = 10);
          Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByReasonAsync(string reason, int page = 1, int pageSize = 10);
          Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByDateRangeAsync(DateTime startDate, DateTime endDate, int page = 1, int pageSize = 10);
          Task<PagedResultDto<StockOutResponseDto>> GetStockOutsByConsigneeAsync(string consigneeName, int page = 1, int pageSize = 10);
          Task<int> GetTotalStockOutsByCategoryAsync(string category);
          Task<int> GetStockOutsByReasonCountAsync(string reason);
          Task<bool> ValidateStockOutAsync(int stoCode);
          Task<bool> ReturnStockItemAsync(int stoCode);
     }
}