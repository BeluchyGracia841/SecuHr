using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class ReferenceLinkResponseDto
     {
          public int ReferenceCode { get; set; }
          public string EmpCode { get; set; }
          public string EmpName { get; set; }
          public string ApCode { get; set; }
          public string ApName { get; set; }
          public int? TrefCode { get; set; }
          public string TrefName { get; set; }
          public string TrefTitle { get; set; }
          public string TrefOrganization { get; set; }
          public string TrefPhone { get; set; }
          public string TrefEmail { get; set; }
          public DateTime CreatedAt { get; set; }
     }
}