using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EmployeeAssignmentResponseDto
     {
          public int AssCode { get; set; }
          public string EmpCode { get; set; }
          public string EmployeeName { get; set; }
          public string StationCode { get; set; }
          public string StationName { get; set; }
          public DateTime AssDate { get; set; }
          public string AssStatus { get; set; }
          public string AssComment { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}