using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class StationResponseDto
     {
          public string Scode { get; set; }
          public string Sname { get; set; }
          public string ScontactName { get; set; }
          public string ScontactTitle { get; set; }
          public string ScontactPhone { get; set; }
          public string ScontactEmail { get; set; }
          public DateTime SopenDate { get; set; }
          public int? SaddressCode { get; set; }
          public string Saddress { get; set; }
          public AddressResponseDto Address { get; set; }
          public string Status { get; set; }
          public DateTime? ClosureDate { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}