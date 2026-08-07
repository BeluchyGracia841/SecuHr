using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class DepartmentResponseDto
     {
          public int DeptCode { get; set; }
          public string DeptName { get; set; }
          public string DeptDescrip { get; set; }
          public string DeptStatus { get; set; }
          public string DeptLead { get; set; }
          public int? BranchId { get; set; }
          public string BranchName { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}