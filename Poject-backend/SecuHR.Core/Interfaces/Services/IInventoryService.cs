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
          Task<StockEntryResponseDto> ReceiveStockAsync(CreateStockEntryDto stockEntryDto);
          Task<StockOutResponseDto> IssueStockAsync(CreateStockOutDto stockOutDto);
          Task<bool> UpdateStockStatusAsync(string category, string serie, string condition, int quantity);
          Task<StockReportResponseDto> GetStockBalanceReportAsync(DateTime? asOfDate = null);
          Task<StockReportResponseDto> GetStockMovementReportAsync(DateTime startDate, DateTime endDate);
          Task<bool> ReassignStockAsync(int stockOutCode, string newConsigneeType, string newConsigneeName);
          Task<int> GetAvailableStockQuantityAsync(string category, string description);
          Task<bool> IsStockAvailableAsync(string category, string serie);
          Task<StockStatusSummaryDto> GetStockStatusSummaryAsync();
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