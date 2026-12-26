using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using Microsoft.EntityFrameworkCore;
using SecurHR.Data;
using System.Linq;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.BranchRead)]
     public class BranchController : BaseApiController
     {
          private readonly IBranchService _branchService;

          public BranchController(IBranchService branchService)
          {
               _branchService = branchService;
          }

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _branchService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          /// <summary>
          /// Chiffres du jour, par branche. Un utilisateur rattaché à une branche ne reçoit que
          /// la sienne ; les montants des prêts sont réservés aux rôles qui lisent les RH.
          /// </summary>
          [HttpGet("dashboard")]
          public async Task<IActionResult> GetDashboard([FromServices] SecurHRDbContext db, [FromServices] ICurrentUser user)
          {
               var today = System.DateTime.Today;
               var month = new System.DateTime(today.Year, today.Month, 1);
               var seesAmounts = AccessRoles.HrRead.Split(',').Any(role => User.IsInRole(role.Trim()));

               var rows = await db.Branches.AsNoTracking()
                    .Where(b => user.BranchId == null || b.BranchId == user.BranchId)
                    .OrderBy(b => b.BranchName)
                    .Select(b => new
                    {
                         Id = b.BranchId,
                         Name = b.BranchName,
                         Location = b.BranchAddress,
                         Employees = db.EmployeePis.Count(e => e.BranchId == b.BranchId && e.EmpStatus == "Actif"),
                         ActivePosts = db.Stations.Count(s => s.BranchId == b.BranchId && s.Status == "Actif"),
                         EmployeesOnLeave = db.EmployeeLeaves
                              .Where(l => l.Employee.BranchId == b.BranchId && l.Status == "Approuvé" && l.EmpLvSdate <= today && l.EmpLvEdate >= today)
                              .Select(l => l.EmpCode).Distinct().Count(),
                         PresentToday = db.EmployeeSchedules
                              .Where(s => s.Employee.BranchId == b.BranchId && s.SchedDate == today && (s.SchedRemark == null || (s.SchedRemark != "AMO" && s.SchedRemark != "OFO" && s.SchedRemark != "Off")))
                              .Select(s => s.EmpCode).Distinct().Count(),
                         LoansAmount = seesAmounts
                              ? db.EmployeeLoans.Where(l => l.Employee.BranchId == b.BranchId && l.EmpLnStatus == "Actif").Sum(l => (decimal?)l.EmpLnGrant) ?? 0
                              : 0,
                         ActiveSanctions = db.EmployeeSanctions.Count(s => s.Employee.BranchId == b.BranchId && s.EmpSancDate >= month),
                         LeaveRequests = db.EmployeeLeaves.Count(l => l.Employee.BranchId == b.BranchId && l.Status == "Soumis")
                    })
                    .ToListAsync();
               return ApiResponse(rows);
          }

          [HttpGet("{id}")]
          public async Task<IActionResult> GetById(int id)
          {
               try
               {
                    var result = await _branchService.GetByIdAsync(id);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("by-name/{name}")]
          public async Task<IActionResult> GetByName(string name)
          {
               try
               {
                    var result = await _branchService.GetBranchByNameAsync(name);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("status/{status}")]
          public async Task<IActionResult> GetByStatus(string status, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _branchService.GetBranchesByStatusAsync(status, page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("with-departments")]
          public async Task<IActionResult> GetWithDepartments([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
          {
               var result = await _branchService.GetBranchesWithDepartmentsAsync(page, pageSize);
               return ApiResponse(result);
          }

          [HttpGet("active-count")]
          public async Task<IActionResult> GetActiveCount()
          {
               var count = await _branchService.GetActiveBranchesCountAsync();
               return ApiResponse(new { Count = count });
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Create([FromBody] CreateBranchDto createDto)
          {
               try
               {
                    var result = await _branchService.CreateAsync(createDto);
                    return ApiCreated(result, "Branche créée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Update(int id, [FromBody] UpdateBranchDto updateDto)
          {
               try
               {
                    var result = await _branchService.UpdateAsync(id, updateDto);
                    return ApiResponse(result, "Branche mise à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{id}/status")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusDto statusDto)
          {
               try
               {
                    var result = await _branchService.UpdateBranchStatusAsync(id, statusDto.Status);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Branche non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{id}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(int id)
          {
               try
               {
                    var result = await _branchService.DeleteAsync(id);
                    if (result)
                         return ApiNoContent("Branche supprimée avec succès");
                    return ApiNotFound("Branche non trouvée");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class UpdateStatusDto
     {
          public string Status { get; set; }
     }
}