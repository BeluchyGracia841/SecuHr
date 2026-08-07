using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des affectations des employés
     /// </summary>
     public interface IEmployeeAssignmentService : IBaseService<CreateEmployeeAssignmentDto, UpdateEmployeeAssignmentDto, EmployeeAssignmentResponseDto>
     {
          Task<PagedResultDto<EmployeeAssignmentResponseDto>> GetAssignmentsForEmployeeAsync(string empCode, int page = 1, int pageSize = 10);
          Task<PagedResultDto<EmployeeAssignmentResponseDto>> GetAssignmentsForStationAsync(string stationCode, int page = 1, int pageSize = 10);
          Task<EmployeeAssignmentResponseDto> GetCurrentAssignmentForEmployeeAsync(string empCode);
          Task<bool> AssignEmployeeToStationAsync(string empCode, string stationCode, System.DateTime assDate);
          Task<bool> EndAssignmentAsync(int assCode);
          Task<bool> ReassignEmployeeAsync(string empCode, string newStationCode, System.DateTime newDate);
          Task<int> GetEmployeesAtStationAsync(string stationCode);
          Task<bool> IsEmployeeAssignedAsync(string empCode);
     }
}