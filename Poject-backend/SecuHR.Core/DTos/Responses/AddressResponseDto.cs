using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class AddressResponseDto
     {
          public int AddressCode { get; set; }
          public string Number { get; set; }
          public string Street1 { get; set; }
          public string Street2 { get; set; }
          public string City { get; set; }
          public string State { get; set; }
          public string Country { get; set; }
          public string CompleteAddress { get; set; }
          public string Category { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}