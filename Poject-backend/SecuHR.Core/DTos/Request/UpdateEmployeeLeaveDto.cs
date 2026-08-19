using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeLeaveDto
     {
          public DateTime? EmpLvSdate { get; set; }
          public DateTime? EmpLvEdate { get; set; }
          public string? Status { get; set; }
     }
}