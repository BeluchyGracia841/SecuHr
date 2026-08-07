using System;
using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateEmployeeLeaveDto
     {
          public int EmpLvCode { get; set; }

          public DateTime? EmpLvSdate { get; set; }
          public DateTime? EmpLvEdate { get; set; }
          public string Status { get; set; }
     }
}