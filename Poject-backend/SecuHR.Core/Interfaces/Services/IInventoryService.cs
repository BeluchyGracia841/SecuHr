using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using System;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion de l'inventaire
     /// </summary>
     public interface IInventoryService
     {
          Task<PagedResultDto<StatusLogDto>> GetStatusLogsAsync(int page, int pageSize, string search, string category);
          Task<PagedResultDto<AssignmentLogDto>> GetAssignmentLogsAsync(int page, int pageSize, string search, string category);
          Task<StockEntryResponseDto> ReceiveStockAsync(CreateStockEntryDto stockEntryDto);
          Task<StockOutResponseDto> IssueStockAsync(CreateStockOutDto stockOutDto);
          Task<bool> UpdateStockStatusAsync(string category, string serie, string condition, int quantity);
          Task<bool> ReassignStockAsync(int stockOutCode, string newConsigneeType, string newConsigneeName);
          Task<int> GetAvailableStockQuantityAsync(string category, string description);
          Task<bool> IsStockAvailableAsync(string category, string serie);
          Task<StockStatusSummaryDto> GetStockStatusSummaryAsync();
     }

     public class StatusLogDto
     {
          public int SlCode { get; set; }
          public System.DateTime SlDate { get; set; }
          public string SlCategory { get; set; } = "";
          public string SlDescription { get; set; } = "";
          public string? SlSerie { get; set; }
          public int StlQty { get; set; }
          public string SlStatus { get; set; } = "";
          public string SlCondition { get; set; } = "";
          public string? SlComment { get; set; }
     }

     public class AssignmentLogDto
     {
          public int AlCode { get; set; }
          public int StoCode { get; set; }
          public System.DateTime AlDate { get; set; }
          public string? EmpCode { get; set; }
          public string? Scode { get; set; }
          public string? ConsType { get; set; }
          public string? ConsName { get; set; }
          public string AlCategory { get; set; } = "";
          public string AlDescription { get; set; } = "";
          public string? AlSerie { get; set; }
          public int AssQty { get; set; }
          public string AlCondition { get; set; } = "";
          public string AlStatus { get; set; } = "";
          public string? AlComment { get; set; }
     }

     public class StockStatusSummaryDto
     {
          public int TotalWeapons { get; set; }
          public int WeaponsInStock { get; set; }
          public int WeaponsAssigned { get; set; }
          public int TotalMunitions { get; set; }
          public int MunitionsInStock { get; set; }
          public int MunitionsAssigned { get; set; }
          public int TotalEquipment { get; set; }
          public int EquipmentInStock { get; set; }
          public int EquipmentAssigned { get; set; }
          public int TotalVehicles { get; set; }
          public int VehiclesInStock { get; set; }
          public int VehiclesAssigned { get; set; }
          public int TotalMaterials { get; set; }
          public int MaterialsInStock { get; set; }
          public int MaterialsAssigned { get; set; }
     }
}