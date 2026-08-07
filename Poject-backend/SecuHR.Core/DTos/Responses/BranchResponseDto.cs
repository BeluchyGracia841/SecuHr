using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class BranchResponseDto
     {
          public int BranchId { get; set; }
          public string BranchName { get; set; }
          public string BranchAddress { get; set; }
          public string BranchPhone1 { get; set; }
          public string BranchPhone2 { get; set; }
          public string BranchEmail { get; set; }
          public string BranchSite { get; set; }
          public string BranchManager { get; set; }
          public string BranchType { get; set; }
          public string BranchStatus { get; set; }
          public string BranchLogo { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}